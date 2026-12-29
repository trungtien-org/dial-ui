import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REMOTE_SKILLS_BASE = "https://trungtien-org.github.io/dial-ui/skills";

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

export function findBundledAssetsDir(): string | null {
  const modDir = getModuleDir();
  const candidates = [
    path.join(modDir, "assets"),
    path.resolve(modDir, "..", "assets"),
    path.resolve(modDir, "..", "dist", "assets"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return null;
}

export function findSkillsRootDir(cwd: string = process.cwd()): string | null {
  // 1. Check bundled assets inside dist/assets/skills (works standalone from /tmp or npm install)
  const assetsDir = findBundledAssetsDir();
  if (assetsDir) {
    const bundledSkills = path.join(assetsDir, "skills");
    if (fs.existsSync(path.join(bundledSkills, "catalog.json"))) {
      return bundledSkills;
    }
  }

  // 2. Walk up from cwd and module dir (monorepo development)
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
  // 1. Check bundled assets inside dist/assets/r (works standalone from /tmp or npm install)
  const assetsDir = findBundledAssetsDir();
  if (assetsDir) {
    const bundledR = path.join(assetsDir, "r");
    if (fs.existsSync(path.join(bundledR, "registry.json"))) {
      return bundledR;
    }
  }

  // 2. Walk up from cwd and module dir (monorepo development)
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
        version: "2.3.0",
        updated: "2026-12-29",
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

export async function loadSkillCatalogAsync(cwd: string = process.cwd()): Promise<{
  catalog: SkillCatalog;
  skillsRoot: string | null;
}> {
  const local = loadSkillCatalog(cwd);
  if (local.skillsRoot && local.catalog.skills.length > 0) {
    return local;
  }
  try {
    const res = await fetch(`${REMOTE_SKILLS_BASE}/catalog.json`);
    if (res.ok) {
      return {
        skillsRoot: null,
        catalog: (await res.json()) as SkillCatalog,
      };
    }
  } catch {
    // ignore remote fallback error
  }
  return local;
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

  const relFromSkills = entry.path.replace(/^skills\//, "");
  const fullPath = path.resolve(skillsRoot, relFromSkills);
  if (!fs.existsSync(fullPath)) return null;
  return {
    entry,
    content: fs.readFileSync(fullPath, "utf8"),
  };
}

export async function loadModularSkillAsync(
  slugOrName: string,
  cwd: string = process.cwd(),
): Promise<{ entry: ModularSkillEntry; content: string } | null> {
  const local = loadModularSkill(slugOrName, cwd);
  if (local) return local;

  const { catalog } = await loadSkillCatalogAsync(cwd);
  const normalized = normalizeSkillName(slugOrName);
  const entry = catalog.skills.find(
    (s) => s.name === normalized || s.slug === slugOrName.toLowerCase(),
  );
  if (!entry) return null;

  try {
    const relFromSkills = entry.path.replace(/^skills\//, "");
    const res = await fetch(`${REMOTE_SKILLS_BASE}/${relFromSkills}`);
    if (res.ok) {
      return { entry, content: await res.text() };
    }
  } catch {
    // ignore
  }
  return null;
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
  const { catalog, skillsRoot } = await loadSkillCatalogAsync(opts.cwd);

  if (opts.print) {
    if (skillsRoot) {
      const masterPath = path.join(skillsRoot, "dial-ui", "SKILL.md");
      if (fs.existsSync(masterPath)) {
        console.log(fs.readFileSync(masterPath, "utf8"));
        return;
      }
    }
    const res = await fetch(`${REMOTE_SKILLS_BASE}/dial-ui/SKILL.md`);
    if (!res.ok) throw new Error("Could not load dial-ui/SKILL.md.");
    console.log(await res.text());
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
    const args = opts.skillArgs ?? [];
    if (args.length === 0) {
      throw new Error("Usage: dial-ui skill add <all|slug...>");
    }

    const targets =
      args.includes("all")
        ? catalog.skills
        : args.map((a) => {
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
      const destDir = path.join(baseInstallDir, skill.name);
      if (skillsRoot && fs.existsSync(path.join(skillsRoot, skill.name))) {
        totalFiles += copyDirRecursive(path.join(skillsRoot, skill.name), destDir, opts.overwrite);
      } else {
        fs.mkdirSync(destDir, { recursive: true });
        const relFromSkills = skill.path.replace(/^skills\//, "");
        const res = await fetch(`${REMOTE_SKILLS_BASE}/${relFromSkills}`);
        if (!res.ok) throw new Error(`Failed to fetch skill ${skill.name}`);
        fs.writeFileSync(path.join(destDir, "SKILL.md"), await res.text(), "utf8");
        totalFiles += 1;
      }
      console.log(`[dial-ui] Installed skill ${skill.name} -> ${path.relative(opts.cwd, destDir)}`);
    }

    console.log(`[dial-ui] Done (${targets.length} skill(s), ${totalFiles} file(s) copied).`);
    return;
  }

  throw new Error(`Unknown skill action: ${opts.action}. Expected 'list' or 'add'.`);
}
