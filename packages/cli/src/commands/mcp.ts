import fs from "node:fs";
import path from "node:path";
import {
  findLocalRegistryDir,
  loadModularSkillAsync,
  loadSkillCatalogAsync,
} from "./skill";

declare const __DIAL_CLI_VERSION__: string | undefined;
const CLI_VERSION = typeof __DIAL_CLI_VERSION__ === "string" ? __DIAL_CLI_VERSION__ : "2.2.0";

const MCP_PROTOCOL_VERSION = "2024-11-05";
const SERVER_INFO = {
  name: "dial-ui-mcp",
  version: CLI_VERSION,
};

type FramingMode = "ndjson" | "content-length";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

interface RegistryIndexItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
}

const THEMES_AND_TOKENS = {
  themes: [
    {
      id: "rams",
      era: "Dieter Rams / Braun 1960s Industrial",
      tokens: { accent: "#df4818", accent2: "#d89b14", lightBg: "#ebe7de", darkBg: "#171614" },
      signature: "Warm matte aluminum, perforated speaker grids, signal orange functionalism",
    },
    {
      id: "field",
      era: "Teenage Engineering OP-1 / TP-7 / TX-6",
      tokens: { accent: "#ef4d14", accent2: "#2473e0", lightBg: "#e5e8ec", darkBg: "#101216" },
      signature: "Bead-blasted aluminum, flush deep OLED displays, 4 color-coded rotary encoders",
    },
    {
      id: "eurorack",
      era: "3U Modular Synth Rack",
      tokens: { accent: "#c93326", accent2: "#00829e", lightBg: "#d4d9df", darkBg: "#13151a" },
      signature: "Brushed anodized faceplates, corner mounting screws, 3.5mm patch jacks & LEDs",
    },
    {
      id: "avionics",
      era: "Glass Cockpit & Multi-Function Display",
      tokens: { accent: "#09795b", accent2: "#c97a08", lightBg: "#dbe1e8", darkBg: "#090d12" },
      signature: "Flip-up safety toggle guards, NVIS emerald HUD & Master Caution amber",
    },
    {
      id: "oscilloscope",
      era: "Tektronix CRT Phosphor Vector Lab",
      tokens: { accent: "#0c8550", accent2: "#0e7ea8", lightBg: "#e3ece6", darkBg: "#040b08" },
      signature: "Smooth vector P31 green phosphor beams, soft bloom & 10x8 technical graticules (non-pixel)",
    },
  ],
  attributes: [
    "data-dial-theme",
    "data-dial-mode",
    "data-dial-density",
    "data-dial-feel",
    "data-dial-reduced-motion",
  ],
  primitives: [
    ".dial-chassis",
    ".dial-panel",
    ".dial-panel-elevated",
    ".dial-recessed",
    ".dial-screen",
    ".dial-etched",
    ".dial-grille",
    ".dial-graticule",
    ".dial-tactile",
  ],
};

const TOOLS = [
  {
    name: "list_components",
    description: "List all dial-ui registry components, tactile hardware blocks, and foundation items.",
    inputSchema: {
      type: "object",
      properties: {
        group: {
          type: "string",
          enum: ["all", "base", "ui", "block"],
          description: "Optional group filter",
        },
      },
    },
  },
  {
    name: "search_components",
    description: "Search dial-ui components and hardware blocks by keyword.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search term (e.g. knob, fader, guard, synth)" },
      },
      required: ["query"],
    },
  },
  {
    name: "get_component",
    description: "Fetch full registry JSON and source code for a specific dial-ui component or block.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Registry item name (e.g. rotary-knob, toggle-guard-switch)" },
      },
      required: ["name"],
    },
  },
  {
    name: "list_themes_and_tokens",
    description: "Return all 5 hardware era themes (rams, field, eurorack, avionics, oscilloscope), tokens, and surface primitives.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_skills",
    description: "List all modular dial-* AI skills available in dial-ui.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string" },
      },
    },
  },
  {
    name: "get_skill",
    description: "Read the SKILL.md playbook for a specific dial-* skill.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Skill slug or name (e.g. dial-tactile-knobs)" },
      },
      required: ["slug"],
    },
  },
  {
    name: "generate_synth_patch_spec",
    description: "Generate a deterministic Eurorack patch configuration and React JSX snippet for PatchCableBoard + OscilloscopeCanvas.",
    inputSchema: {
      type: "object",
      properties: {
        preset: {
          type: "string",
          enum: ["bass-acid", "fm-bell", "ambient-drone", "clock-arp"],
          description: "Synth patch archetype",
        },
      },
    },
  },
];

const RESOURCES = [
  {
    uri: "dial-ui://registry",
    name: "dial-ui Registry Index",
    mimeType: "application/json",
    description: "Complete list of dial-ui components and hardware blocks",
  },
  {
    uri: "dial-ui://themes",
    name: "dial-ui 5 Hardware Themes & Tokens",
    mimeType: "application/json",
    description: "Design tokens and primitives across Rams, Field, Eurorack, Avionics, and Oscilloscope",
  },
  {
    uri: "dial-ui://skills",
    name: "dial-ui AI Skills Catalog",
    mimeType: "application/json",
    description: "Modular dial-* AI skills catalog",
  },
];

async function readRegistryJson<T>(
  registry: string | undefined,
  cwd: string,
  filename: string,
): Promise<T> {
  const localDir =
    registry && !registry.startsWith("http")
      ? path.resolve(registry)
      : findLocalRegistryDir(cwd);

  if (localDir) {
    const filePath = path.join(localDir, filename);
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
    }
  }

  const baseUrl = (registry || "https://trungtien-org.github.io/dial-ui/r").replace(/\/+$/, "");
  const res = await fetch(`${baseUrl}/${filename}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${filename}`);
  return (await res.json()) as T;
}

function generatePatchSpec(preset: string) {
  const specs: Record<string, { waveform: string; frequency: number; modulation: number; cutoff: number; bpm: number; connections: Array<{ from: string; to: string }> }> = {
    "bass-acid": {
      waveform: "sawtooth",
      frequency: 2.2,
      modulation: 0.45,
      cutoff: 1200,
      bpm: 126,
      connections: [
        { from: "vco-out", to: "vcf-in" },
        { from: "vcf-out", to: "vca-in" },
        { from: "env-out", to: "vcf-cv" },
      ],
    },
    "fm-bell": {
      waveform: "fm",
      frequency: 4.5,
      modulation: 0.82,
      cutoff: 4200,
      bpm: 108,
      connections: [
        { from: "lfo-out", to: "vco-fm" },
        { from: "vco-out", to: "vca-in" },
      ],
    },
    "ambient-drone": {
      waveform: "triangle",
      frequency: 1.4,
      modulation: 0.28,
      cutoff: 880,
      bpm: 76,
      connections: [
        { from: "vco-out", to: "vcf-in" },
        { from: "lfo-out", to: "vcf-cv" },
        { from: "vcf-out", to: "vca-in" },
      ],
    },
    "clock-arp": {
      waveform: "square",
      frequency: 3.2,
      modulation: 0.35,
      cutoff: 2400,
      bpm: 132,
      connections: [
        { from: "vco-out", to: "vcf-in" },
        { from: "vcf-out", to: "vca-in" },
        { from: "lfo-out", to: "vco-fm" },
      ],
    },
  };
  return specs[preset] ?? specs["bass-acid"];
}

export async function runMcpServer(opts: { registry?: string; cwd: string }): Promise<void> {
  let framing: FramingMode = "content-length";
  let buffer = Buffer.alloc(0);

  const send = (payload: Record<string, unknown>) => {
    const json = JSON.stringify(payload);
    if (framing === "ndjson") {
      process.stdout.write(`${json}\n`);
    } else {
      const byteLength = Buffer.byteLength(json, "utf8");
      process.stdout.write(`Content-Length: ${byteLength}\r\n\r\n${json}`);
    }
  };

  const handleRequest = async (req: JsonRpcRequest) => {
    const id = req.id;
    if (id === undefined || id === null) {
      // Notification (e.g. notifications/initialized) — no response
      return;
    }

    try {
      switch (req.method) {
        case "initialize":
          send({
            jsonrpc: "2.0",
            id,
            result: {
              protocolVersion: MCP_PROTOCOL_VERSION,
              capabilities: { tools: {}, resources: {} },
              serverInfo: SERVER_INFO,
            },
          });
          return;

        case "ping":
          send({ jsonrpc: "2.0", id, result: {} });
          return;

        case "tools/list":
          send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
          return;

        case "resources/list":
          send({ jsonrpc: "2.0", id, result: { resources: RESOURCES } });
          return;

        case "resources/read": {
          const uri = String(req.params?.uri ?? "");
          if (uri === "dial-ui://themes") {
            send({
              jsonrpc: "2.0",
              id,
              result: {
                contents: [
                  { uri, mimeType: "application/json", text: JSON.stringify(THEMES_AND_TOKENS, null, 2) },
                ],
              },
            });
            return;
          }
          if (uri === "dial-ui://skills") {
            const { catalog } = await loadSkillCatalogAsync(opts.cwd);
            send({
              jsonrpc: "2.0",
              id,
              result: {
                contents: [{ uri, mimeType: "application/json", text: JSON.stringify(catalog, null, 2) }],
              },
            });
            return;
          }
          if (uri === "dial-ui://registry") {
            const idx = await readRegistryJson<{ items: RegistryIndexItem[] }>(
              opts.registry,
              opts.cwd,
              "registry.json",
            );
            send({
              jsonrpc: "2.0",
              id,
              result: {
                contents: [{ uri, mimeType: "application/json", text: JSON.stringify(idx, null, 2) }],
              },
            });
            return;
          }
          throw new Error(`Unknown resource URI: ${uri}`);
        }

        case "tools/call": {
          const toolName = String(req.params?.name ?? "");
          const args = (req.params?.arguments ?? {}) as Record<string, unknown>;

          let text = "";
          if (toolName === "list_components") {
            const idx = await readRegistryJson<{ items: RegistryIndexItem[] }>(
              opts.registry,
              opts.cwd,
              "registry.json",
            );
            const group = String(args.group ?? "all");
            const filtered = idx.items.filter((item) => {
              if (group === "all") return true;
              if (group === "block") return item.type === "registry:block";
              if (group === "base") {
                return ["dial-styles", "dial-provider", "dial-icons"].includes(item.name);
              }
              return (
                item.type === "registry:ui" &&
                !["dial-provider", "dial-icons"].includes(item.name)
              );
            });
            text = JSON.stringify({ total: filtered.length, items: filtered }, null, 2);
          } else if (toolName === "search_components") {
            const q = String(args.query ?? "").toLowerCase();
            const idx = await readRegistryJson<{ items: RegistryIndexItem[] }>(
              opts.registry,
              opts.cwd,
              "registry.json",
            );
            const matches = idx.items.filter((item) =>
              `${item.name} ${item.title ?? ""} ${item.description ?? ""}`.toLowerCase().includes(q),
            );
            text = JSON.stringify({ query: q, count: matches.length, items: matches }, null, 2);
          } else if (toolName === "get_component") {
            const name = String(args.name ?? "").trim();
            const item = await readRegistryJson<Record<string, unknown>>(
              opts.registry,
              opts.cwd,
              `${name}.json`,
            );
            text = JSON.stringify(item, null, 2);
          } else if (toolName === "list_themes_and_tokens") {
            text = JSON.stringify(THEMES_AND_TOKENS, null, 2);
          } else if (toolName === "list_skills") {
            const { catalog } = await loadSkillCatalogAsync(opts.cwd);
            const cat = args.category ? String(args.category) : null;
            const list = cat ? catalog.skills.filter((s) => s.category === cat) : catalog.skills;
            text = JSON.stringify({ total: list.length, skills: list }, null, 2);
          } else if (toolName === "get_skill") {
            const slug = String(args.slug ?? "");
            const loaded = await loadModularSkillAsync(slug, opts.cwd);
            if (!loaded) throw new Error(`Skill not found: ${slug}`);
            text = loaded.content;
          } else if (toolName === "generate_synth_patch_spec") {
            const preset = String(args.preset ?? "bass-acid");
            text = JSON.stringify({ preset, ...generatePatchSpec(preset) }, null, 2);
          } else {
            throw new Error(`Unknown tool: ${toolName}`);
          }

          send({
            jsonrpc: "2.0",
            id,
            result: { content: [{ type: "text", text }] },
          });
          return;
        }

        default:
          send({
            jsonrpc: "2.0",
            id,
            error: { code: -32601, message: `Method not found: ${req.method}` },
          });
      }
    } catch (error) {
      send({
        jsonrpc: "2.0",
        id,
        error: {
          code: -32000,
          message: error instanceof Error ? error.message : String(error),
        },
      });
    }
  };

  const drainBuffer = () => {
    while (buffer.length > 0) {
      const text = buffer.toString("utf8");
      const trimmedStart = text.trimStart();
      if (trimmedStart.startsWith("{")) {
        framing = "ndjson";
        const nl = buffer.indexOf(0x0a);
        if (nl === -1) return;
        const line = buffer.subarray(0, nl).toString("utf8").trim();
        buffer = buffer.subarray(nl + 1);
        if (!line) continue;
        try {
          void handleRequest(JSON.parse(line) as JsonRpcRequest);
        } catch {
          // Ignore malformed line
        }
        continue;
      }

      const sep = buffer.indexOf("\r\n\r\n");
      if (sep === -1) return;
      const header = buffer.subarray(0, sep).toString("utf8");
      const lenMatch = header.match(/Content-Length:\s*(\d+)/i);
      if (!lenMatch) {
        buffer = buffer.subarray(sep + 4);
        continue;
      }
      const len = Number.parseInt(lenMatch[1], 10);
      if (buffer.length < sep + 4 + len) return;
      const body = buffer.subarray(sep + 4, sep + 4 + len).toString("utf8");
      buffer = buffer.subarray(sep + 4 + len);
      framing = "content-length";
      try {
        void handleRequest(JSON.parse(body) as JsonRpcRequest);
      } catch {
        // Ignore malformed frame
      }
    }
  };

  await new Promise<void>((resolve) => {
    process.stdin.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
      drainBuffer();
    });
    process.stdin.on("end", () => resolve());
  });
}
