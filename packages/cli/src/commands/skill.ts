import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface ModularSkillEntry {
  name: string;
  slug: string;
  title: string;
  titleVi: string;
  summary: string;
  summaryVi: string;
  category: string;
  kind: "executable" | "playbook";
  featured: boolean;
  updated: string;
  path: string;
  script: string | null;
  scriptCommand: string | null;
  installCommand: string;
  tags: string[];
}

export interface SkillCatalog {
  version: string;
  updated: string;
  repo: string;
  total: number;
  counts: { executable: number; playbook: number };
  categories: Array<{ id: string; label: string; labelVi: string }>;
  skills: ModularSkillEntry[];
}

export interface SkillCommandOptions {
  cwd: string;
  action?: string;
  skillArgs?: string[];
  target?: string;
  claude: boolean;
  overwrite: boolean;
  print: boolean;
}

function getModuleDir(): string {
  try {
    return path.dirname(fileURLToPath(import.meta.url));
  } catch {
    return process.cwd();
  }
}

export function findSkillsRootDir(cwd: string = process.cwd()): string | null {
  const roots = [cwd, getModuleDir()];
  const visited = new Set<string>();

  for (const start of roots) {
    let current = path.resolve(start);
    for (let depth = 0; depth < 8; depth++) {
      if (visited.has(current)) break;
      visited.add(current);

      const candidate = path.join(current, "skills");
      if (fs.existsSync(path.join(candidate, "catalog.json"))) {
        return candidate;
      }

      const parent = path.dirname(current);
      if (parent === current) break;
      current = parent;
    }
  }
  return null;
}

export function findLocalRegistryDir(cwd: string = process.cwd()): string | null {
  const roots = [cwd, getModuleDir()];
  const visited = new Set<string>();

  for (const start of roots) {
    let current = path.resolve(start);
    for (let depth = 0; depth < 8; depth++) {
      if (visited.has(current)) break;
      visited.add(current);

      const candidate = path.join(current, "apps", "web", "public", "r");
      if (fs.existsSync(path.join(candidate, "registry.json"))) {
        return candidate;
      }

      const parent = path.dirname(current);
      if (parent === current) break;
      current = parent;
    }
  }
  return null;
}

export function normalizeSkillName(raw: string): string {
  const clean = raw.trim().toLowerCase().replace(/^\/+|\/+$/g, "");
  if (!clean) return "";
  if (clean === "dial-ui") return clean;
  return clean.startsWith("dial-") ? clean : `dial-${clean}`;
}

export function loadSkillCatalog(cwd: string = process.cwd()): {
  catalog: SkillCatalog;
  skillsRoot: string | null;
} {
  const skillsRoot = findSkillsRootDir(cwd);
  if (!skillsRoot) {
    return {
      skillsRoot: null,
      catalog: {
        version: "1.0.0",
        updated: "2026-12-28",
        repo: "trungtien-org/dial-ui",
        total: 0,
        counts: { executable: 0, playbook: 0 },
        categories: [],
        skills: [],
      },
    };
  }

  const raw = fs.readFileSync(path.join(skillsRoot, "catalog.json"), "utf8");
  return {
    skillsRoot,
    catalog: JSON.parse(raw) as SkillCatalog,
  };
}

export function loadModularSkill(
  slugOrName: string,
  cwd: string = process.cwd(),
): { entry: ModularSkillEntry; content: string } | null {
  const { catalog, skillsRoot } = loadSkillCatalog(cwd);
  if (!skillsRoot) return null;

  const normalized = normalizeSkillName(slugOrName);
  const entry = catalog.skills.find(
    (s) => s.name === normalized || s.slug === slugOrName.toLowerCase(),
  );
  if (!entry) return null;

  const fullPath = path.resolve(path.dirname(skillsRoot), entry.path);
  if (!fs.existsSync(fullPath)) return null;
  return {
    entry,
    content: fs.readFileSync(fullPath, "utf8"),
  };
}

function copyDirRecursive(srcDir: string, destDir: string, overwrite: boolean): number {
  let count = 0;
  fs.mkdirSync(destDir, { recursive: true });
  for (const item of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, item.name);
    const destPath = path.join(destDir, item.name);
    if (item.isDirectory()) {
      count += copyDirRecursive(srcPath, destPath, overwrite);
    } else if (!fs.existsSync(destPath) || overwrite) {
      fs.copyFileSync(srcPath, destPath);
      count += 1;
    }
  }
  return count;
}

export async function handleSkillCommand(opts: SkillCommandOptions): Promise<void> {
  const { catalog, skillsRoot } = loadSkillCatalog(opts.cwd);

  if (opts.print) {
    if (!skillsRoot) {
      throw new Error("Local skills/ directory not found.");
    }
    const masterPath = path.join(skillsRoot, "dial-ui", "SKILL.md");
    console.log(fs.readFileSync(masterPath, "utf8"));
    return;
  }

  if (!opts.action || opts.action === "list") {
    console.log(`dial-ui Modular AI Skills (${catalog.skills.length} total):`);
    for (const s of catalog.skills) {
      console.log(`  - ${s.name.padEnd(26)} [${s.kind.padEnd(10)}] ${s.title}`);
    }
    return;
  }

  if (opts.action === "add") {
    if (!skillsRoot) {
      throw new Error("Could not locate local skills/ catalog.");
    }
    const args = opts.skillArgs ?? [];
    if (args.length === 0) {
      throw new Error("Usage: dial-ui skill add <all|slug...>");
    }

    const targets =
      args.includes("all")
        ? catalog.skills
        : args
            .map((a) => {
              const norm = normalizeSkillName(a);
              const found = catalog.skills.find((s) => s.name === norm || s.slug === a);
              if (!found) throw new Error(`Unknown skill: ${a}`);
              return found;
            });

    const baseInstallDir = opts.target
      ? path.resolve(opts.cwd, opts.target)
      : path.join(opts.cwd, opts.claude ? ".claude" : ".agents", "skills");

    let totalFiles = 0;
    for (const skill of targets) {
      const srcDir = path.join(skillsRoot, skill.name);
      const destDir = path.join(baseInstallDir, skill.name);
      totalFiles += copyDirRecursive(srcDir, destDir, opts.overwrite);
      console.log(`[dial-ui] Installed skill ${skill.name} -> ${path.relative(opts.cwd, destDir)}`);
    }

    console.log(`[dial-ui] Done (${targets.length} skill(s), ${totalFiles} file(s) copied).`);
    return;
  }

  throw new Error(`Unknown skill action: ${opts.action}. Expected 'list' or 'add'.`);
}
