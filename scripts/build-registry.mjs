#!/usr/bin/env node
/**
 * dial-ui Registry & llms.txt Generator
 *
 * Scans packages/ui/src/components/*.tsx and packages/ui/src/blocks/*.tsx for @registry
 * JSDoc pragmas, combines them with base items (dial-styles, dial-provider, dial-icons),
 * and emits shadcn-compatible JSON files plus llms.txt into apps/web/public/.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const UI_SRC = path.join(ROOT, "packages", "ui", "src");
const PUBLIC_DIR = path.join(ROOT, "apps", "web", "public");
const REGISTRY_DIR = path.join(PUBLIC_DIR, "r");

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

function toFileType(relPath, fallback) {
  if (relPath.endsWith(".css")) return "registry:file";
  if (relPath.startsWith("lib/")) return "registry:lib";
  return fallback;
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

function collectBaseItems() {
  const themeNames = ["rams", "field", "eurorack", "avionics", "oscilloscope"];
  const styleFiles = [
    "styles/tokens.css",
    ...themeNames.map((t) => `styles/themes/${t}.css`),
    "styles/index.css",
  ].map((relPath) => ({
    path: `dial-ui/${relPath}`,
    type: "registry:file",
    target: `src/${relPath}`,
    content: readUiFile(relPath),
  }));

  const providerFiles = [
    "lib/types.ts",
    "lib/cn.ts",
    "lib/audio.ts",
    "lib/physics.ts",
    "provider/DialProvider.tsx",
  ].map((relPath) => ({
    path: `dial-ui/${relPath}`,
    type: toFileType(relPath, "registry:ui"),
    content: readUiFile(relPath),
  }));

  const iconFiles = ["icons/DialIcon.tsx", "icons/index.ts"].map((relPath) => ({
    path: `dial-ui/${relPath}`,
    type: "registry:ui",
    content: readUiFile(relPath),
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
        "Context provider managing 5 hardware eras, light/dark modes, density, tactileFeel, reducedMotion, scoped preview stages (target='self'), catenary/spring physics, and zero-asset procedural Web Audio synthesis.",
      dependencies: ["clsx", "tailwind-merge"],
      registryDependencies: ["dial-styles"],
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

function inferRegistryDeps(content, declared) {
  const deps = new Set(declared);
  const importRe = /(?:from|import)\s+["'](\.[^"']+)["']/g;
  let match;
  while ((match = importRe.exec(content)) !== null) {
    const spec = match[1];
    if (spec.startsWith("../lib/") || spec.startsWith("../provider/")) {
      deps.add("dial-provider");
    } else if (spec.startsWith("../icons")) {
      deps.add("dial-icons");
    } else if (spec.startsWith("../components/")) {
      const target = spec.slice("../components/".length).split("/")[0];
      if (target && target !== "index") {
        deps.add(target.replace(/\.(ts|tsx)$/, ""));
      }
    } else if (spec.startsWith("./") && !spec.endsWith("/index")) {
      const sibling = spec.slice(2).split("/")[0].replace(/\.(ts|tsx)$/, "");
      if (sibling && sibling !== "index") deps.add(sibling);
    }
  }
  return Array.from(deps);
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
    const fullPath = path.join(dir, file);
    const content = fs.readFileSync(fullPath, "utf8");
    const pragma = parseRegistryPragma(content);
    if (!pragma) {
      console.warn(`[build-registry] Skipping ${subdir}/${file}: missing @registry pragma`);
      continue;
    }

    const type = toRegistryType(pragma.type || defaultType);
    const registryDependencies = inferRegistryDeps(
      content,
      splitCsv(pragma.registryDependencies),
    );
    items.push({
      $schema: ITEM_SCHEMA,
      name: pragma.name,
      type,
      title: pragma.title || pragma.name,
      description: pragma.description || "",
      dependencies: splitCsv(pragma.dependencies),
      registryDependencies,
      files: [
        {
          path: `dial-ui/${subdir}/${file}`,
          type,
          content,
        },
      ],
    });
  }
  return items;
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
          `- **${item.title}** (\`${item.name}\`): ${item.description} — Registry: \`${DEFAULT_BASE_URL}/r/${item.name}.json\``,
      )
      .join("\n");

  return `# dial-ui

> Tactile hardware, industrial design & analog synth component library for React 19 & Tailwind CSS v4. One unified non-pixel API switching smoothly across 5 industrial eras (\`rams\`, \`field\`, \`eurorack\`, \`avionics\`, \`oscilloscope\`) × Light/Dark modes, with tactile rotary/catenary/spring physics, zero-asset procedural Web Audio acoustics, and ${DIAL_ICON_COUNT} technical vector SVG icons.

## Installation

### Option 1: Standalone npm package
\`\`\`bash
npm install dial-ui
\`\`\`

\`\`\`tsx
import { DialProvider, RotaryKnob, OscilloscopeCanvas } from "dial-ui";
import "dial-ui/styles.css";

export function App() {
  return (
    <DialProvider defaultTheme="rams" defaultMode="light" defaultSound>
      <RotaryKnob label="CUTOFF" defaultValue={64} detents={11} unit="%" />
    </DialProvider>
  );
}
\`\`\`

### Option 2: dial-ui CLI & Built-in stdio MCP Server
\`\`\`bash
npx @dial-ui/cli init
npx @dial-ui/cli add dial-provider rotary-knob oscilloscope-canvas
npx @dial-ui/cli skill add all
npx @dial-ui/cli mcp
\`\`\`

### Option 3: shadcn-compatible Registry JSON
\`\`\`bash
npx shadcn@latest add ${DEFAULT_BASE_URL}/r/rotary-knob.json
\`\`\`

## 5 Hardware Eras & Attributes
- \`data-dial-theme\`: \`"rams"\` | \`"field"\` | \`"eurorack"\` | \`"avionics"\` | \`"oscilloscope"\`
- \`data-dial-mode\`: \`"light"\` | \`"dark"\`
- \`data-dial-density\`: \`"compact"\` | \`"comfortable"\` | \`"spacious"\`
- \`data-dial-feel\`: \`"crisp"\` | \`"heavy"\` | \`"smooth"\`

### Themes
- **rams** (Dieter Rams / Braun 1960s): warm matte aluminum, speaker perforation grids, signal orange functional accents
- **field** (Teenage Engineering OP-1 / TP-7 / TX-6): bead-blasted aluminum, flush deep OLED readouts, 4 color-coded encoders
- **eurorack** (3U Modular Synth): brushed anodized faceplates, corner mounting screws, 3.5mm patch jacks & LEDs
- **avionics** (Glass Cockpit & MFD): guarded safety toggles, NVIS emerald HUD & Master Caution amber
- **oscilloscope** (Tektronix CRT Vector): smooth P31 phosphor traces with bloom & 10×8 technical graticules (smooth vector, never pixel art)

## Foundation Registry Items
${formatList(baseItems)}

## Base UI Components (${uiItems.length})
${formatList(uiItems)}

## Signature Tactile Hardware Blocks (${blockItems.length})
${formatList(blockItems)}

## Full Registry Index
- Registry JSON: \`${DEFAULT_BASE_URL}/r/registry.json\`
- LLMs Guide: \`${DEFAULT_BASE_URL}/llms.txt\`
`;
}

function main() {
  const baseItems = collectBaseItems();
  const componentItems = scanDirectoryItems("components", "ui");
  const blockItems = scanDirectoryItems("blocks", "block");
  const allItems = [...baseItems, ...componentItems, ...blockItems];

  fs.rmSync(REGISTRY_DIR, { recursive: true, force: true });
  fs.mkdirSync(REGISTRY_DIR, { recursive: true });

  for (const item of allItems) {
    fs.writeFileSync(
      path.join(REGISTRY_DIR, `${item.name}.json`),
      `${JSON.stringify(item, null, 2)}\n`,
      "utf8",
    );
  }

  const registryIndex = {
    $schema: REGISTRY_SCHEMA,
    name: "dial-ui",
    homepage: DEFAULT_BASE_URL,
    items: allItems.map(({ $schema: _s, files, ...meta }) => ({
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

  console.log(
    `[build-registry] Generated ${allItems.length} registry items (${baseItems.length} base, ${componentItems.length} ui, ${blockItems.length} blocks), registry.json, and llms.txt`,
  );
}

main();
