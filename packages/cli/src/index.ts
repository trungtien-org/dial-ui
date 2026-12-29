import fs from "node:fs";
import path from "node:path";
import { runMcpServer } from "./commands/mcp";
import { findLocalRegistryDir, handleSkillCommand } from "./commands/skill";

declare const __DIAL_CLI_VERSION__: string | undefined;
const CLI_VERSION = typeof __DIAL_CLI_VERSION__ === "string" ? __DIAL_CLI_VERSION__ : "2.3.0";

const DEFAULT_REGISTRY_URL = "https://trungtien-org.github.io/dial-ui/r";
const COMPONENTS_CONFIG_FILE = "components.json";
const BASE_ITEM_NAMES = new Set(["dial-styles", "dial-provider", "dial-icons"]);

interface ParsedArgs {
  command: string;
  positionals: string[];
  registry?: string;
  cwd: string;
  yes: boolean;
  overwrite: boolean;
  dryRun: boolean;
  target?: string;
  claude: boolean;
  print: boolean;
}

interface RegistryIndexItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
}

interface RegistryFile {
  path: string;
  type: string;
  target?: string;
  content: string;
}

interface RegistryItemPayload extends RegistryIndexItem {
  dependencies?: string[];
  registryDependencies?: string[];
  files?: RegistryFile[];
}

interface ComponentsConfig {
  $schema?: string;
  style?: string;
  rsc?: boolean;
  tsx?: boolean;
  tailwind?: Record<string, unknown>;
  aliases?: Record<string, string>;
  registries?: Record<string, string>;
  [key: string]: unknown;
}

function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const envBase = process.env.DIAL_REGISTRY_BASE_URL?.replace(/\/+$/, "");
  let registry =
    process.env.DIAL_REGISTRY_URL || (envBase ? `${envBase}/r` : undefined);
  let cwd = process.cwd();
  let yes = false;
  let overwrite = false;
  let dryRun = false;
  let target: string | undefined;
  let claude = false;
  let print = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === "--registry" || arg === "-r") && argv[i + 1]) {
      registry = argv[++i];
    } else if (arg === "--cwd" && argv[i + 1]) {
      cwd = path.resolve(argv[++i]);
    } else if (arg === "--target" && argv[i + 1]) {
      target = argv[++i];
    } else if (arg === "--yes" || arg === "-y") {
      yes = true;
    } else if (arg === "--overwrite" || arg === "-o") {
      overwrite = true;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--claude") {
      claude = true;
    } else if (arg === "--print") {
      print = true;
    } else if (arg === "--help" || arg === "-h") {
      return { command: "help", positionals: [], registry, cwd, yes, overwrite, dryRun, target, claude, print };
    } else if (arg === "--version" || arg === "-v") {
      return { command: "version", positionals: [], registry, cwd, yes, overwrite, dryRun, target, claude, print };
    } else if (!arg.startsWith("-")) {
      positionals.push(arg);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  const command = positionals.shift() || "help";
  return { command, positionals, registry, cwd, yes, overwrite, dryRun, target, claude, print };
}

function isRemoteRegistry(registry: string): boolean {
  return registry.startsWith("http://") || registry.startsWith("https://");
}

function normalizeRegistryEntry(registry: string): string {
  const trimmed = registry.replace(/\/+$/, "");
  if (isRemoteRegistry(trimmed)) {
    return trimmed.endsWith("/{name}.json") ? trimmed : `${trimmed}/{name}.json`;
  }
  return trimmed;
}

function stripTemplateFromRegistry(value: string): string {
  return value.replace(/\/\{name\}\.json$/, "").replace(/\/+$/, "");
}

function extractItemSlug(raw: string): string {
  const trimmed = raw.trim();
  const urlMatch = trimmed.match(/\/r\/([^/?#]+?)(?:\.json)?(?:[?#].*)?$/);
  if (urlMatch) return urlMatch[1];
  return trimmed.replace(/^@dial-ui\//, "").replace(/\.json$/, "");
}

function readComponentsConfig(cwd: string): ComponentsConfig | null {
  const configPath = path.join(cwd, COMPONENTS_CONFIG_FILE);
  if (!fs.existsSync(configPath)) return null;
  return JSON.parse(fs.readFileSync(configPath, "utf8")) as ComponentsConfig;
}

function resolveRegistry(args: ParsedArgs, preferLocalAssets = true): string {
  if (args.registry) return stripTemplateFromRegistry(args.registry);
  const configured = readComponentsConfig(args.cwd)?.registries?.["@dial-ui"];
  if (configured) return stripTemplateFromRegistry(configured);
  if (preferLocalAssets) {
    const localOrBundled = findLocalRegistryDir(args.cwd);
    if (localOrBundled) return localOrBundled;
  }
  return DEFAULT_REGISTRY_URL;
}

function resolveSafeOutputPath(cwd: string, targetRel: string): string {
  const resolvedCwd = path.resolve(cwd);
  const resolvedOut = path.resolve(resolvedCwd, targetRel);
  const relative = path.relative(resolvedCwd, resolvedOut);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Refusing to write outside project root: ${targetRel}`);
  }
  return resolvedOut;
}

async function fetchJson<T>(registry: string, filename: string, cwd: string): Promise<T> {
  if (!isRemoteRegistry(registry)) {
    const filePath = path.resolve(registry, filename);
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
    }
    // Fallback to remote registry if local file is missing
    const remoteUrl = `${DEFAULT_REGISTRY_URL}/${filename}`;
    const res = await fetch(remoteUrl);
    if (!res.ok) {
      throw new Error(`Local registry file not found (${filePath}) and remote fallback failed (HTTP ${res.status})`);
    }
    return (await res.json()) as T;
  }

  const url = `${registry.replace(/\/+$/, "")}/${filename}`;
  try {
    const response = await fetch(url);
    if (response.ok) {
      return (await response.json()) as T;
    }
    throw new Error(`HTTP ${response.status}`);
  } catch (err) {
    // Fallback to bundled offline assets when remote fetch fails
    const bundled = findLocalRegistryDir(cwd);
    if (bundled) {
      const localPath = path.join(bundled, filename);
      if (fs.existsSync(localPath)) {
        return JSON.parse(fs.readFileSync(localPath, "utf8")) as T;
      }
    }
    throw new Error(`Failed to fetch ${url} (${err instanceof Error ? err.message : String(err)})`);
  }
}

function printHelp(): void {
  console.log(`@trungtien-org/dial-ui-cli v${CLI_VERSION}

Usage:
  dial-ui init [--cwd <dir>] [--registry <url|path>] [-y] [-o]
  dial-ui add <name...> [--cwd <dir>] [--registry <url|path>] [--dry-run] [-y] [-o]
  dial-ui list [--cwd <dir>] [--registry <url|path>]
  dial-ui skill list [--cwd <dir>]
  dial-ui skill add <all|slug...> [--target <dir> | --claude] [--cwd <dir>] [-o]
  dial-ui skill --print [--cwd <dir>]
  dial-ui mcp [--registry <url|path>] [--cwd <dir>]
  dial-ui --version | --help
`);
}

function handleInit(args: ParsedArgs): void {
  const configPath = path.join(args.cwd, COMPONENTS_CONFIG_FILE);
  const registryValue = normalizeRegistryEntry(args.registry ?? DEFAULT_REGISTRY_URL);
  const exists = fs.existsSync(configPath);
  fs.mkdirSync(args.cwd, { recursive: true });

  if (exists && !args.overwrite) {
    const existing = readComponentsConfig(args.cwd) ?? {};
    const updated: ComponentsConfig = {
      ...existing,
      registries: {
        ...(existing.registries ?? {}),
        "@dial-ui": registryValue,
      },
    };
    fs.writeFileSync(configPath, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
    console.log(`[dial-ui] Updated ${configPath} with @dial-ui registry`);
  } else {
    const config: ComponentsConfig = {
      $schema: "https://ui.shadcn.com/schema.json",
      style: "new-york",
      rsc: false,
      tsx: true,
      tailwind: {
        config: "",
        css: "src/styles/dial/index.css",
        baseColor: "neutral",
        cssVariables: true,
      },
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
      },
      registries: {
        "@dial-ui": registryValue,
      },
    };
    fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
    console.log(`[dial-ui] Created ${configPath}`);
  }
}

async function handleList(args: ParsedArgs): Promise<void> {
  const registry = resolveRegistry(args, true);
  const index = await fetchJson<{ items: RegistryIndexItem[] }>(registry, "registry.json", args.cwd);
  const groups: Record<"base" | "ui" | "block", RegistryIndexItem[]> = {
    base: [],
    ui: [],
    block: [],
  };

  for (const item of index.items) {
    if (item.type === "registry:block") groups.block.push(item);
    else if (item.type === "registry:style" || BASE_ITEM_NAMES.has(item.name)) groups.base.push(item);
    else groups.ui.push(item);
  }

  console.log(`@trungtien-org/dial-ui registry v${CLI_VERSION} (${registry}) — ${index.items.length} items:`);
  for (const key of ["base", "ui", "block"] as const) {
    console.log(`\n[${key}] (${groups[key].length})`);
    for (const item of groups[key]) {
      console.log(`  - ${item.name.padEnd(24)} ${item.description ?? ""}`);
    }
  }
}

async function handleAdd(args: ParsedArgs): Promise<void> {
  if (args.positionals.length === 0) {
    throw new Error("Usage: dial-ui add <name...> [--registry <url|path>] [--dry-run] [-o]");
  }
  const registry = resolveRegistry(args, true);
  const visited = new Set<string>();
  const requiredDeps = new Set<string>();
  let written = 0;
  let skipped = 0;

  const installItem = async (rawName: string): Promise<void> => {
    const name = extractItemSlug(rawName);
    if (!name || visited.has(name)) return;
    visited.add(name);

    const payload = await fetchJson<RegistryItemPayload>(registry, `${name}.json`, args.cwd);
    for (const dep of payload.registryDependencies ?? []) {
      await installItem(dep);
    }

    for (const file of payload.files ?? []) {
      const targetRel = file.target ?? path.join("src/components/ui", file.path);
      const outPath = resolveSafeOutputPath(args.cwd, targetRel);
      const exists = fs.existsSync(outPath);

      if (exists && !args.overwrite) {
        skipped += 1;
        console.log(`[dial-ui] Skipped existing ${targetRel}`);
        continue;
      }

      if (args.dryRun) {
        written += 1;
        console.log(`[dial-ui] [dry-run] Would write ${targetRel}`);
        continue;
      }

      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, file.content, "utf8");
      written += 1;
      console.log(`[dial-ui] Added ${targetRel}`);
    }

    for (const dep of payload.dependencies ?? []) requiredDeps.add(dep);
  };

  for (const name of args.positionals) {
    await installItem(name);
  }

  console.log(
    `[dial-ui] Done (${written} ${args.dryRun ? "planned" : "written"}, ${skipped} skipped, ${visited.size} items resolved).`,
  );
  if (requiredDeps.size > 0) {
    console.log(`[dial-ui] Required npm packages: ${Array.from(requiredDeps).sort().join(", ")}`);
  }
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  switch (args.command) {
    case "init":
      handleInit(args);
      break;
    case "list":
      await handleList(args);
      break;
    case "add":
      await handleAdd(args);
      break;
    case "skill":
      await handleSkillCommand({
        cwd: args.cwd,
        action: args.positionals[0],
        skillArgs: args.positionals.slice(1),
        target: args.target,
        claude: args.claude,
        overwrite: args.overwrite,
        print: args.print,
      });
      break;
    case "mcp":
      await runMcpServer({ registry: args.registry, cwd: args.cwd });
      break;
    case "version":
      console.log(CLI_VERSION);
      break;
    case "help":
    default:
      printHelp();
      break;
  }
}

main().catch((err: unknown) => {
  console.error(`[dial-ui] Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
