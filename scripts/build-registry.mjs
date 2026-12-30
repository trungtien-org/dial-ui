#!/usr/bin/env node
/**
 * dial-ui Registry, llms.txt, Skills Mirror & Sitemap Generator (v2.3.0)
 *
 * Scans packages/ui/src/components/*.tsx and packages/ui/src/blocks/*.tsx for @registry
 * JSDoc pragmas, combines them with base items (dial-styles, dial-provider, dial-icons),
 * rewrites all relative imports to shadcn @/ aliases, converts all registryDependencies
 * to full HTTPS URLs, infers npm dependencies, and emits:
 *   - apps/web/public/r/*.json & registry.json
 *   - apps/web/public/llms.txt
 *   - apps/web/public/skills/
 *   - apps/web/public/robots.txt & sitemap.xml
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const UI_SRC = path.join(ROOT, "packages", "ui", "src");
const SKILLS_SRC = path.join(ROOT, "skills");
const PUBLIC_DIR = path.join(ROOT, "apps", "web", "public");
const REGISTRY_DIR = path.join(PUBLIC_DIR, "r");
const PUBLIC_SKILLS_DIR = path.join(PUBLIC_DIR, "skills");
const WEB_CATALOG_META = path.join(ROOT, "apps", "web", "src", "catalog", "registry-meta.json");

const ROOT_PKG = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const VERSION = ROOT_PKG.version || "2.4.0";

const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json";

const DEFAULT_BASE_URL = (
  process.env.DIAL_REGISTRY_BASE_URL ||
  "https://trungtien-org.github.io/dial-ui"
).replace(/\/+$/, "");

function parseRegistryPragma(source) {
  const blockMatch = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
  if (!blockMatch) return null;
  const body = blockMatch[1];
  const attrs = {};
  const attrRegex = /(\w+)\s*=\s*"([^"]*)"/g;
  let match;
  while ((match = attrRegex.exec(body)) !== null) {
    attrs[match[1]] = match[2].trim();
  }
  if (!attrs.name) return null;
  return attrs;
}

function splitCsv(value) {
  if (!value) return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function toRegistryType(rawType) {
  switch (rawType) {
    case "block":
      return "registry:block";
    case "style":
      return "registry:style";
    case "lib":
      return "registry:lib";
    case "ui":
    default:
      return "registry:ui";
  }
}

function readUiFile(relPath) {
  return fs.readFileSync(path.join(UI_SRC, relPath), "utf8");
}

function countDialIcons() {
  const source = readUiFile("icons/DialIcon.tsx");
  const mapMatch = source.match(/export const DIAL_ICONS\s*=\s*\{([\s\S]*?)\}\s*as const;/);
  if (!mapMatch) {
    throw new Error("Could not locate DIAL_ICONS map in icons/DialIcon.tsx");
  }
  const entries = mapMatch[1].match(/^\s*[A-Za-z0-9_]+Icon\s*(?::|,)/gm);
  return entries ? entries.length : 0;
}

const DIAL_ICON_COUNT = countDialIcons();

function toRegistryDepUrl(dep) {
  const clean = dep.trim();
  if (!clean) return "";
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  const slug = clean.replace(/^@dial-ui\//, "").replace(/\.json$/, "");
  return `${DEFAULT_BASE_URL}/r/${slug}.json`;
}

/**
 * Rewrite relative TS/TSX module imports into standard shadcn @/ alias imports:
 *  - ../lib/* or ./lib-sibling -> @/lib/dial/*
 *  - ../provider/DialProvider -> @/components/ui/dial/dial-provider
 *  - ../icons/DialIcon -> @/components/ui/dial/icons/DialIcon
 *  - ../icons -> @/components/ui/dial/icons
 *  - ../components/<x>, ../blocks/<x>, ./<sibling> -> @/components/ui/dial/<x>
 */
function rewriteImportsForRegistry(content, relPath) {
  const isLib = relPath.startsWith("lib/");
  const isIcons = relPath.startsWith("icons/");

  return content.replace(
    /((?:from|import)\s+["'])(\.[^"']+)(["'])/g,
    (full, prefix, spec, suffix) => {
      let target = spec;
      if (spec.startsWith("../lib/")) {
        target = `@/lib/dial/${spec.slice("../lib/".length).replace(/\.(ts|tsx)$/, "")}`;
      } else if (spec.startsWith("../provider/DialProvider")) {
        target = "@/components/ui/dial/dial-provider";
      } else if (spec.startsWith("../icons/DialIcon")) {
        target = "@/components/ui/dial/icons/DialIcon";
      } else if (spec === "../icons" || spec === "../icons/index") {
        target = "@/components/ui/dial/icons";
      } else if (spec.startsWith("../components/")) {
        const mod = spec.slice("../components/".length).replace(/\.(ts|tsx)$/, "");
        target = `@/components/ui/dial/${mod}`;
      } else if (spec.startsWith("../blocks/")) {
        const mod = spec.slice("../blocks/".length).replace(/\.(ts|tsx)$/, "");
        target = `@/components/ui/dial/${mod}`;
      } else if (spec.startsWith("./")) {
        const mod = spec.slice(2).replace(/\.(ts|tsx)$/, "");
        if (isLib) {
          target = `@/lib/dial/${mod}`;
        } else if (isIcons) {
          target = `@/components/ui/dial/icons/${mod}`;
        } else {
          target = `@/components/ui/dial/${mod}`;
        }
      }
      return `${prefix}${target}${suffix}`;
    },
  );
}

function inferNpmDeps(content, declared) {
  const deps = new Set(declared);
  if (/from\s+["']@base-ui\/react(?:\/[^"']*)?["']/.test(content)) {
    deps.add("@base-ui/react");
  }
  if (/from\s+["']class-variance-authority["']/.test(content)) {
    deps.add("class-variance-authority");
  }
  if (/from\s+["']clsx["']/.test(content)) {
    deps.add("clsx");
  }
  if (/from\s+["']tailwind-merge["']/.test(content)) {
    deps.add("tailwind-merge");
  }
  return Array.from(deps).sort();
}

function inferRegistryDeps(content, declared, selfName) {
  const slugs = new Set(
    declared
      .map((d) =>
        d
          .trim()
          .replace(/^https?:\/\/[^/]+\/.*\/r\//, "")
          .replace(/^@dial-ui\//, "")
          .replace(/\.json$/, ""),
      )
      .filter(Boolean),
  );

  const importRe = /(?:from|import)\s+["'](\.[^"']+)["']/g;
  let match;
  while ((match = importRe.exec(content)) !== null) {
    const spec = match[1];
    if (spec.startsWith("../lib/") || spec.startsWith("../provider/")) {
      slugs.add("dial-provider");
    } else if (spec.startsWith("../icons")) {
      slugs.add("dial-icons");
    } else if (spec.startsWith("../components/")) {
      const target = spec.slice("../components/".length).split("/")[0];
      if (target && target !== "index") {
        slugs.add(target.replace(/\.(ts|tsx)$/, ""));
      }
    } else if (spec.startsWith("../blocks/")) {
      const target = spec.slice("../blocks/".length).split("/")[0];
      if (target && target !== "index") {
        slugs.add(target.replace(/\.(ts|tsx)$/, ""));
      }
    } else if (spec.startsWith("./") && !spec.endsWith("/index")) {
      const sibling = spec.slice(2).split("/")[0].replace(/\.(ts|tsx)$/, "");
      if (sibling && sibling !== "index") slugs.add(sibling);
    }
  }

  slugs.delete(selfName);
  return Array.from(slugs)
    .sort()
    .map((slug) => toRegistryDepUrl(slug));
}

function collectBaseItems() {
  const themeNames = ["rams", "field", "eurorack", "avionics", "oscilloscope"];
  const styleFiles = [
    "styles/tokens.css",
    ...themeNames.map((t) => `styles/themes/${t}.css`),
    "styles/index.css",
  ].map((relPath) => ({
    path: `dial-ui/${relPath}`,
    type: "registry:file",
    target: `src/styles/dial/${relPath.slice("styles/".length)}`,
    content: readUiFile(relPath),
  }));

  const providerFiles = [
    {
      relPath: "lib/types.ts",
      type: "registry:lib",
      target: "src/lib/dial/types.ts",
    },
    {
      relPath: "lib/cn.ts",
      type: "registry:lib",
      target: "src/lib/dial/cn.ts",
    },
    {
      relPath: "lib/audio.ts",
      type: "registry:lib",
      target: "src/lib/dial/audio.ts",
    },
    {
      relPath: "lib/physics.ts",
      type: "registry:lib",
      target: "src/lib/dial/physics.ts",
    },
    {
      relPath: "provider/DialProvider.tsx",
      type: "registry:ui",
      target: "src/components/ui/dial/dial-provider.tsx",
    },
  ].map(({ relPath, type, target }) => ({
    path: `dial-ui/${relPath}`,
    type,
    target,
    content: rewriteImportsForRegistry(readUiFile(relPath), relPath),
  }));

  const iconFiles = ["icons/DialIcon.tsx", "icons/index.ts"].map((relPath) => ({
    path: `dial-ui/${relPath}`,
    type: "registry:ui",
    target: `src/components/ui/dial/${relPath}`,
    content: rewriteImportsForRegistry(readUiFile(relPath), relPath),
  }));

  return [
    {
      $schema: ITEM_SCHEMA,
      name: "dial-styles",
      type: "registry:style",
      title: "Dial Styles & 5 Hardware Themes",
      description:
        "Core --dial-* CSS tokens, tactile hardware primitives (.dial-chassis, .dial-panel, .dial-recessed, .dial-screen, .dial-grille, .dial-graticule), and all 5 industrial themes (rams, field, eurorack, avionics, oscilloscope) in Light & Dark modes.",
      dependencies: [],
      registryDependencies: [],
      files: styleFiles,
    },
    {
      $schema: ITEM_SCHEMA,
      name: "dial-provider",
      type: "registry:ui",
      title: "DialProvider, Physics & Web Audio Synth",
      description:
        "Context provider managing 5 hardware eras, light/dark modes, density, tactileFeel, OS prefers-reduced-motion sync, scoped preview stages (target='self'), catenary/spring physics, and zero-asset procedural Web Audio synthesis.",
      dependencies: ["clsx", "tailwind-merge"],
      registryDependencies: [toRegistryDepUrl("dial-styles")],
      files: providerFiles,
    },
    {
      $schema: ITEM_SCHEMA,
      name: "dial-icons",
      type: "registry:ui",
      title: `Dial Technical Vector Icons (${DIAL_ICON_COUNT})`,
      description: `${DIAL_ICON_COUNT} precision 24x24 geometric technical SVG icons (hardware, waveforms, telemetry, transport, interface) with DIAL_ICONS map and category index.`,
      dependencies: [],
      registryDependencies: [],
      files: iconFiles,
    },
  ];
}

function extractPropsFromSource(source) {
  const props = [];
  const ifaceRe = /export\s+interface\s+(\w+Props)(?:\s+extends\s+[^{]+)?\s*\{([\s\S]*?)\n\}/g;
  let match;
  while ((match = ifaceRe.exec(source)) !== null) {
    const interfaceName = match[1];
    const body = match[2];
    const lines = body.split("\n");
    let pendingDoc = "";
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith("/**") || line.startsWith("*") || line.startsWith("//")) {
        const cleaned = line
          .replace(/^\/\*\*?/, "")
          .replace(/\*\/$/, "")
          .replace(/^\*/, "")
          .replace(/^\/\//, "")
          .trim();
        if (cleaned) pendingDoc = pendingDoc ? `${pendingDoc} ${cleaned}` : cleaned;
        continue;
      }
      const propMatch = line.match(/^["']?([A-Za-z0-9_-]+)["']?(\?)?:\s*([^;]+);?$/);
      if (propMatch) {
        props.push({
          interfaceName,
          name: propMatch[1],
          optional: Boolean(propMatch[2]),
          type: propMatch[3].trim(),
          description: pendingDoc,
        });
      }
      pendingDoc = "";
    }
  }
  return props;
}

function scanDirectoryItems(subdir, defaultType) {
  const dir = path.join(UI_SRC, subdir);
  if (!fs.existsSync(dir)) return [];

  const entries = fs
    .readdirSync(dir)
    .filter(
      (file) =>
        file.endsWith(".tsx") &&
        !file.endsWith(".test.tsx") &&
        !file.endsWith(".spec.tsx") &&
        file !== "index.tsx",
    )
    .sort();

  const items = [];
  for (const file of entries) {
    const relPath = `${subdir}/${file}`;
    const fullPath = path.join(dir, file);
    const rawContent = fs.readFileSync(fullPath, "utf8");
    const pragma = parseRegistryPragma(rawContent);
    if (!pragma) {
      console.warn(`[build-registry] Skipping ${relPath}: missing @registry pragma`);
      continue;
    }

    const type = toRegistryType(pragma.type || defaultType);
    const registryDependencies = inferRegistryDeps(
      rawContent,
      splitCsv(pragma.registryDependencies),
      pragma.name,
    );
    const dependencies = inferNpmDeps(rawContent, splitCsv(pragma.dependencies));
    const rewrittenContent = rewriteImportsForRegistry(rawContent, relPath);

    items.push({
      $schema: ITEM_SCHEMA,
      name: pragma.name,
      type,
      title: pragma.title || pragma.name,
      description: pragma.description || "",
      dependencies,
      registryDependencies,
      _extractedProps: extractPropsFromSource(rawContent),
      files: [
        {
          path: `dial-ui/${relPath}`,
          type: "registry:ui",
          target: `src/components/ui/dial/${file}`,
          content: rewrittenContent,
        },
      ],
    });
  }
  return items;
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

function generateLlmsTxt(items) {
  const baseItems = items.filter((item) =>
    ["dial-styles", "dial-provider", "dial-icons"].includes(item.name),
  );
  const uiItems = items.filter(
    (item) =>
      item.type === "registry:ui" &&
      !["dial-provider", "dial-icons"].includes(item.name),
  );
  const blockItems = items.filter((item) => item.type === "registry:block");

  const formatList = (list) =>
    list
      .map(
        (item) =>
          `- **${item.title}** (\`${item.name}\`): ${item.description} — Registry: \`${DEFAULT_BASE_URL}/r/${item.name}.json\` · Docs: \`${DEFAULT_BASE_URL}/docs/${item.name}\``,
      )
      .join("\n");

  return `# dial-ui (v${VERSION})

> Tactile hardware, industrial design & analog synth component library for React 19 & Tailwind CSS v4. One unified non-pixel API switching smoothly across 5 industrial eras (\`rams\`, \`field\`, \`eurorack\`, \`avionics\`, \`oscilloscope\`) × Light/Dark modes, with tactile rotary/catenary/spring physics, zero-asset procedural Web Audio acoustics, and ${DIAL_ICON_COUNT} technical vector SVG icons.

## Installation

### Option 1: shadcn-compatible Registry JSON (Recommended — Works Today)
\`\`\`bash
npx shadcn@latest add ${DEFAULT_BASE_URL}/r/dial-provider.json
npx shadcn@latest add ${DEFAULT_BASE_URL}/r/rotary-knob.json
npx shadcn@latest add ${DEFAULT_BASE_URL}/r/field-recorder.json
\`\`\`

Then import the hardware tokens CSS in your global stylesheet:
\`\`\`css
@import "./styles/dial/index.css";
\`\`\`

\`\`\`tsx
import { DialProvider } from "@/components/ui/dial/dial-provider";
import { RotaryKnob } from "@/components/ui/dial/rotary-knob";

export function App() {
  return (
    <DialProvider defaultTheme="rams" defaultMode="light">
      <RotaryKnob label="CUTOFF" defaultValue={64} detents={11} unit="%" />
    </DialProvider>
  );
}
\`\`\`

### Option 2: Standalone Package & CLI / Stdio MCP (\`@trungtien-org/dial-ui\`, \`@trungtien-org/dial-ui-cli\`)
> Note: \`@trungtien-org/dial-ui\` and \`@trungtien-org/dial-ui-cli\` (v${VERSION}) are currently distributed via GitHub source / local tarball (\`npm pack\`) and are not yet published to \`npmjs.org\`.

\`\`\`bash
# Clone & build locally:
git clone https://github.com/trungtien-org/dial-ui.git
cd dial-ui && npm ci && npm run build

# Run standalone CLI or stdio MCP from any directory (bundled offline assets):
node packages/cli/dist/index.js list
node packages/cli/dist/index.js add rotary-knob field-recorder oscilloscope-canvas
node packages/cli/dist/index.js skill add all
node packages/cli/dist/index.js mcp
\`\`\`

## 5 Hardware Eras & Attributes
- \`data-dial-theme\`: \`"rams"\` | \`"field"\` | \`"eurorack"\` | \`"avionics"\` | \`"oscilloscope"\`
- \`data-dial-mode\`: \`"light"\` | \`"dark"\`
- \`data-dial-density\`: \`"compact"\` | \`"comfortable"\` | \`"spacious"\`
- \`data-dial-feel\`: \`"crisp"\` | \`"heavy"\` | \`"smooth"\`
- \`data-dial-reduced-motion\`: \`"true"\` | \`"false"\` (auto-syncs with OS \`prefers-reduced-motion\`)

### Themes
- **rams** (Dieter Rams / Braun 1960s): warm matte aluminum, speaker perforation grids, ET-66 pill keycaps, Braun Signal Orange functional accents
- **field** (Teenage Engineering OP-1 / TP-7 / TX-6): bead-blasted CNC aluminum, flush pitch-black OLED readouts, 4 color-coded encoders
- **eurorack** (3U Modular Synth): brushed anodized faceplates, corner mounting screws, 3.5mm patch jacks & LEDs
- **avionics** (Glass Cockpit & MFD): 45° chamfered corners, guarded safety toggles, NVIS emerald HUD & Master Caution amber hazard stripes
- **oscilloscope** (Tektronix CRT Vector): smooth P31 phosphor traces with bloom & 10×8 technical graticules (smooth vector, never pixel art; Light mode = daylight bench chassis with dark CRT bezel)

## Foundation Registry Items (${baseItems.length})
${formatList(baseItems)}

## Base UI Components (${uiItems.length})
${formatList(uiItems)}

## Signature Tactile Hardware & App Blocks (${blockItems.length})
${formatList(blockItems)}

## Documentation & Endpoints
- Live Site: \`${DEFAULT_BASE_URL}/\`
- Components: \`${DEFAULT_BASE_URL}/components\`
- Blocks: \`${DEFAULT_BASE_URL}/blocks\`
- Component Detail Docs: \`${DEFAULT_BASE_URL}/docs/<slug>\`
- Studios: \`${DEFAULT_BASE_URL}/studios\`
- Templates: \`${DEFAULT_BASE_URL}/templates\`
- Vector Icons: \`${DEFAULT_BASE_URL}/icons\`
- AI Skills: \`${DEFAULT_BASE_URL}/skills\`
- Releases & Changelog: \`${DEFAULT_BASE_URL}/releases\`
- Registry JSON: \`${DEFAULT_BASE_URL}/r/registry.json\`
- LLMs Guide: \`${DEFAULT_BASE_URL}/llms.txt\`
`;
}

function generateSitemapXml(items) {
  const today = new Date().toISOString().slice(0, 10);
  const staticRoutes = [
    "",
    "/components",
    "/blocks",
    "/studios",
    "/templates",
    "/icons",
    "/skills",
    "/releases",
  ];
  const docRoutes = items
    .filter((i) => i.type === "registry:ui" || i.type === "registry:block")
    .map((i) => `/docs/${i.name}`);

  const urls = [...staticRoutes, ...docRoutes]
    .map(
      (route) => `  <url>
    <loc>${DEFAULT_BASE_URL}${route || "/"}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function main() {
  const baseItems = collectBaseItems();
  const componentItems = scanDirectoryItems("components", "ui");
  const blockItems = scanDirectoryItems("blocks", "block");
  const allItems = [...baseItems, ...componentItems, ...blockItems];

  fs.rmSync(REGISTRY_DIR, { recursive: true, force: true });
  fs.mkdirSync(REGISTRY_DIR, { recursive: true });

  const docsMeta = {};
  for (const rawItem of allItems) {
    const { _extractedProps, ...cleanItem } = rawItem;
    fs.writeFileSync(
      path.join(REGISTRY_DIR, `${cleanItem.name}.json`),
      `${JSON.stringify(cleanItem, null, 2)}\n`,
      "utf8",
    );
    docsMeta[cleanItem.name] = {
      name: cleanItem.name,
      type: cleanItem.type,
      title: cleanItem.title,
      description: cleanItem.description,
      dependencies: cleanItem.dependencies,
      registryDependencies: cleanItem.registryDependencies,
      props: _extractedProps ?? [],
    };
  }

  fs.writeFileSync(
    WEB_CATALOG_META,
    `${JSON.stringify(docsMeta, null, 2)}\n`,
    "utf8",
  );

  const registryIndex = {
    $schema: REGISTRY_SCHEMA,
    name: "@trungtien-org/dial-ui",
    version: VERSION,
    homepage: DEFAULT_BASE_URL,
    items: allItems.map(({ $schema: _s, _extractedProps: _p, files, ...meta }) => ({
      ...meta,
      files: files.map(({ path: filePath, type, target }) => ({
        path: filePath,
        type,
        ...(target ? { target } : {}),
      })),
    })),
  };

  fs.writeFileSync(
    path.join(REGISTRY_DIR, "registry.json"),
    `${JSON.stringify(registryIndex, null, 2)}\n`,
    "utf8",
  );

  fs.writeFileSync(
    path.join(PUBLIC_DIR, "llms.txt"),
    generateLlmsTxt(allItems),
    "utf8",
  );

  // Mirror skills/ into apps/web/public/skills/ for remote fallback
  if (fs.existsSync(SKILLS_SRC)) {
    fs.rmSync(PUBLIC_SKILLS_DIR, { recursive: true, force: true });
    copyDirRecursive(SKILLS_SRC, PUBLIC_SKILLS_DIR);
  }

  // Emit robots.txt & sitemap.xml
  fs.writeFileSync(
    path.join(PUBLIC_DIR, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${DEFAULT_BASE_URL}/sitemap.xml\n`,
    "utf8",
  );
  fs.writeFileSync(
    path.join(PUBLIC_DIR, "sitemap.xml"),
    generateSitemapXml(allItems),
    "utf8",
  );

  console.log(
    `[build-registry] Generated ${allItems.length} registry items (${baseItems.length} base, ${componentItems.length} ui, ${blockItems.length} blocks), registry.json, llms.txt, skills mirror, robots.txt, and sitemap.xml (v${VERSION})`,
  );
}

main();
