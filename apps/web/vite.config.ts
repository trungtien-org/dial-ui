import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.VITE_BASE_PATH || "/";
const PUBLIC_SITE_ORIGIN = "https://trungtien-org.github.io/dial-ui";

interface RegistryItemBrief {
  name: string;
  type: string;
  title: string;
  description: string;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function patchHtmlMeta(
  template: string,
  opts: {
    title: string;
    description: string;
    canonicalUrl?: string;
    ogUrl?: string;
    robots?: string;
  },
): string {
  const safeTitle = escapeHtmlAttr(opts.title);
  const safeDesc = escapeHtmlAttr(opts.description);

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    );

  if (opts.canonicalUrl) {
    const safeCanonical = escapeHtmlAttr(opts.canonicalUrl);
    html = html
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
        `<link rel="canonical" href="${safeCanonical}" />`,
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
        `<meta property="og:url" content="${escapeHtmlAttr(opts.ogUrl ?? opts.canonicalUrl)}" />`,
      );
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, "");
  }

  if (opts.robots) {
    html = html.replace(
      "</head>",
      `    <meta name="robots" content="${escapeHtmlAttr(opts.robots)}" />\n  </head>`,
    );
  }

  return html;
}

function writeStaticRoute(distDir: string, routePath: string, html: string) {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  if (!clean) return;
  // Emit BOTH <route>/index.html and <route>.html so static hosts (GitHub Pages,
  // local static servers without SPA fallback) return HTTP 200 directly for both
  // /route and /route/ without 404 or redirect hops.
  const dirFile = path.join(distDir, clean, "index.html");
  const flatFile = path.join(distDir, `${clean}.html`);
  fs.mkdirSync(path.dirname(dirFile), { recursive: true });
  fs.writeFileSync(dirFile, html, "utf8");
  fs.mkdirSync(path.dirname(flatFile), { recursive: true });
  fs.writeFileSync(flatFile, html, "utf8");
}

function dialStaticRoutesPlugin(): Plugin {
  return {
    name: "dial-static-routes",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const indexPath = path.join(distDir, "index.html");
      const registryPath = path.resolve(__dirname, "public/r/registry.json");
      if (!fs.existsSync(indexPath) || !fs.existsSync(registryPath)) return;

      const template = fs.readFileSync(indexPath, "utf8");
      const registry = JSON.parse(fs.readFileSync(registryPath, "utf8")) as {
        items: RegistryItemBrief[];
      };

      const staticPages: Array<{
        route: string;
        canonical?: string;
        title: string;
        description: string;
      }> = [
        {
          route: "/components",
          title: "Components & Catalog — dial-ui",
          description:
            "Browse all interactive dial-ui registry items across Foundation, Base UI, Micro-Components, and Hardware & App Blocks.",
        },
        {
          route: "/blocks",
          title: "Hardware & Application Blocks — dial-ui",
          description:
            "Explore signature tactile hardware blocks (RotaryKnob, DetentFader, FieldRecorder, XYPad, ChannelStrip, TransportBar, ModulationMatrix) and app blocks.",
        },
        {
          route: "/studios",
          title: "Interactive Hardware Studios — dial-ui",
          description:
            "Playable multi-instrument hardware studios: AI Model Control Deck, Modular Patch Synth & Scope Lab, and Mission Control Telemetry Rack.",
        },
        {
          route: "/templates",
          title: "Full-App Templates — dial-ui",
          description:
            "Production-grade instrument workspaces: Audio Mastering Console, AI Agent Fleet Telemetry, and Field Instrument Workbench.",
        },
        {
          route: "/icons",
          title: "Technical Vector Icons — dial-ui",
          description:
            "71 precision 24x24 geometric hardware, waveform, transport, and telemetry SVG icons with one-click JSX copy.",
        },
        {
          route: "/skills",
          title: "CLI, MCP & AI Skills — dial-ui",
          description:
            "Install dial-ui via shadcn Registry JSON, offline-bundled CLI, stdio MCP server, and 8 modular AI skills.",
        },
        {
          route: "/ecosystem",
          canonical: `${PUBLIC_SITE_ORIGIN}/skills`,
          title: "CLI, MCP & AI Skills — dial-ui",
          description:
            "Install dial-ui via shadcn Registry JSON, offline-bundled CLI, stdio MCP server, and 8 modular AI skills.",
        },
        {
          route: "/releases",
          title: "Releases & Changelog — dial-ui",
          description:
            "Version history, component releases, and design craft milestones for dial-ui.",
        },
        {
          route: "/changelog",
          canonical: `${PUBLIC_SITE_ORIGIN}/releases`,
          title: "Releases & Changelog — dial-ui",
          description:
            "Version history, component releases, and design craft milestones for dial-ui.",
        },
      ];

      let emittedCount = 0;
      for (const page of staticPages) {
        const canonicalUrl = page.canonical ?? `${PUBLIC_SITE_ORIGIN}${page.route}`;
        const html = patchHtmlMeta(template, {
          title: page.title,
          description: page.description,
          canonicalUrl,
        });
        writeStaticRoute(distDir, page.route, html);
        emittedCount += 1;
      }

      for (const item of registry.items) {
        const canonicalUrl = `${PUBLIC_SITE_ORIGIN}/docs/${item.name}`;
        const html = patchHtmlMeta(template, {
          title: `${item.title} (${item.name}) — dial-ui`,
          description: item.description || `${item.title} documentation and live preview for dial-ui.`,
          canonicalUrl,
        });
        writeStaticRoute(distDir, `/docs/${item.name}`, html);
        writeStaticRoute(distDir, `/docs/components/${item.name}`, html);
        emittedCount += 2;
      }

      // Emit hydrated 404.html WITHOUT any client redirect so unknown routes
      // genuinely return HTTP 404 from static hosts while rendering Hardware404.
      const notFoundHtml = patchHtmlMeta(template, {
        title: "404 — Signal Path Not Found · dial-ui",
        description: "The requested dial-ui route was not found.",
        robots: "noindex",
      });
      fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

      console.log(
        `[dial-static-routes] Emitted ${emittedCount} static HTTP-200 route entrypoints + hydrated 404.html into ${distDir}`,
      );
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), dialStaticRoutesPlugin()],
  resolve: {
    alias: {
      "@trungtien-org/dial-ui/icons": path.resolve(__dirname, "../../packages/ui/src/icons/index.ts"),
      "@trungtien-org/dial-ui": path.resolve(__dirname, "../../packages/ui/src/index.ts"),
      "dial-ui/icons": path.resolve(__dirname, "../../packages/ui/src/icons/index.ts"),
      "dial-ui": path.resolve(__dirname, "../../packages/ui/src/index.ts"),
    },
  },
  server: {
    port: 5178,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react/")) {
            return "react-vendor";
          }
          if (id.includes("node_modules/@base-ui")) {
            return "base-ui";
          }
          if (id.includes("/packages/ui/src/icons/")) {
            return "dial-icons";
          }
          if (id.includes("/packages/ui/src/blocks/")) {
            return "dial-blocks";
          }
          if (id.includes("/packages/ui/src/components/")) {
            return "dial-components";
          }
          if (id.includes("/packages/ui/src/")) {
            return "dial-core";
          }
          return undefined;
        },
      },
    },
  },
});
