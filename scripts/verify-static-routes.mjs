#!/usr/bin/env node
/**
 * Static Route HTTP 200 / 404 Crawler Verification (Zero SPA Fallback)
 *
 * Mounts apps/web/dist at /dial-ui/ on a pure static HTTP server that mirrors
 * GitHub Pages file resolution (exact file -> .html -> dir/index.html -> 404.html
 * with HTTP 404). Verifies:
 *  - Every public route & every /docs/:slug (and /docs/components/:slug) returns HTTP 200
 *  - Route-specific <title> and <link rel="canonical"> are present
 *  - Unknown routes return genuine HTTP 404 (never fake 200 or ?spa= redirect)
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "apps", "web", "dist");
const REGISTRY_PATH = path.join(ROOT, "apps", "web", "public", "r", "registry.json");
const BASE_PREFIX = "/dial-ui";

function contentTypeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".html") return "text/html; charset=utf-8";
  if (ext === ".js" || ext === ".mjs") return "application/javascript; charset=utf-8";
  if (ext === ".css") return "text/css; charset=utf-8";
  if (ext === ".json") return "application/json; charset=utf-8";
  if (ext === ".svg") return "image/svg+xml";
  if (ext === ".png") return "image/png";
  if (ext === ".xml") return "application/xml; charset=utf-8";
  if (ext === ".txt") return "text/plain; charset=utf-8";
  return "application/octet-stream";
}

function createStrictStaticServer(distDir) {
  return http.createServer((req, res) => {
    const parsed = new URL(req.url || "/", "http://127.0.0.1");
    let pathname = decodeURIComponent(parsed.pathname);

    if (pathname === BASE_PREFIX) {
      res.writeHead(301, { Location: `${BASE_PREFIX}/` });
      res.end();
      return;
    }

    if (!pathname.startsWith(`${BASE_PREFIX}/`)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Outside base path");
      return;
    }

    const rel = pathname.slice(BASE_PREFIX.length);
    const normalized = path.posix.normalize(rel).replace(/^\/+/, "");
    const candidate = path.join(distDir, normalized);

    const resolveStaticFile = () => {
      if (!normalized) {
        return path.join(distDir, "index.html");
      }
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
      const asHtml = `${candidate}.html`;
      if (fs.existsSync(asHtml) && fs.statSync(asHtml).isFile()) {
        return asHtml;
      }
      const asDirIndex = path.join(candidate, "index.html");
      if (fs.existsSync(asDirIndex) && fs.statSync(asDirIndex).isFile()) {
        return asDirIndex;
      }
      return null;
    };

    const resolved = resolveStaticFile();
    if (resolved) {
      res.writeHead(200, { "Content-Type": contentTypeFor(resolved) });
      res.end(fs.readFileSync(resolved));
      return;
    }

    const notFoundFile = path.join(distDir, "404.html");
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(fs.existsSync(notFoundFile) ? fs.readFileSync(notFoundFile) : "404 Not Found");
  });
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error(`[verify-static-routes] FAIL: ${DIST_DIR} does not exist. Build apps/web first.`);
    process.exit(1);
  }

  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  const server = createStrictStaticServer(DIST_DIR);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const origin = `http://127.0.0.1:${port}${BASE_PREFIX}`;

  const failures = [];
  let canonicalPages200 = 0;
  let aliasAndSlash200 = 0;
  let assets200 = 0;
  let checked404 = 0;

  async function expect200(relPath, expectedCanonical, expectedTitlePart, kind = "page") {
    const res = await fetch(`${origin}${relPath}`, { redirect: "manual" });
    const body = await res.text();
    if (res.status !== 200) {
      failures.push(`Expected 200 for ${relPath}, got ${res.status}`);
      return;
    }
    if (expectedCanonical && !body.includes(`rel="canonical" href="${expectedCanonical}"`)) {
      failures.push(`Missing/mismatched canonical on ${relPath} (expected ${expectedCanonical})`);
    }
    if (expectedTitlePart) {
      const escaped = expectedTitlePart.replaceAll("&", "&amp;");
      if (!body.includes(expectedTitlePart) && !body.includes(escaped)) {
        failures.push(`Missing title text "${expectedTitlePart}" on ${relPath}`);
      }
    }
    if (body.includes("?spa=")) {
      failures.push(`Forbidden ?spa= redirect artifact found in ${relPath}`);
    }
    if (kind === "page") canonicalPages200 += 1;
    else aliasAndSlash200 += 1;
  }

  async function expect404(relPath) {
    const res = await fetch(`${origin}${relPath}`, { redirect: "manual" });
    const body = await res.text();
    if (res.status !== 404) {
      failures.push(`Expected 404 for unknown route ${relPath}, got ${res.status}`);
      return;
    }
    if (body.includes("?spa=") || body.includes("l.replace(")) {
      failures.push(`404 response on ${relPath} still contains client redirect hack!`);
    }
    if (!body.includes('name="robots" content="noindex"')) {
      failures.push(`404 response on ${relPath} missing noindex meta`);
    }
    checked404 += 1;
  }

  try {
    await expect200("/", "https://trungtien-org.github.io/dial-ui/", "dial-ui", "page");
    for (const r of [
      "/components",
      "/blocks",
      "/studios",
      "/templates",
      "/icons",
      "/skills",
      "/releases",
    ]) {
      await expect200(r, `https://trungtien-org.github.io/dial-ui${r}`, undefined, "page");
    }
    for (const r of ["/components/", "/blocks/"]) {
      const canonicalSlug = r.replace(/\/+$/, "");
      await expect200(r, `https://trungtien-org.github.io/dial-ui${canonicalSlug}`, undefined, "alias");
    }

    // Alias routes preserve canonical target
    await expect200("/ecosystem", "https://trungtien-org.github.io/dial-ui/skills", undefined, "alias");
    await expect200("/changelog", "https://trungtien-org.github.io/dial-ui/releases", undefined, "alias");

    // Every registry item (including dial-styles, button, and all blocks)
    for (const item of registry.items) {
      const canonical = `https://trungtien-org.github.io/dial-ui/docs/${item.name}`;
      await expect200(`/docs/${item.name}`, canonical, item.title, "page");
      await expect200(`/docs/${item.name}/`, canonical, item.title, "alias");
      await expect200(`/docs/components/${item.name}`, canonical, item.title, "alias");
    }

    // Public machine-readable endpoints
    for (const asset of ["/r/registry.json", "/r/button.json", "/llms.txt", "/sitemap.xml", "/favicon.svg"]) {
      const res = await fetch(`${origin}${asset}`, { redirect: "manual" });
      if (res.status !== 200) {
        failures.push(`Expected 200 for static asset ${asset}, got ${res.status}`);
      } else {
        assets200 += 1;
      }
    }

    // Unknown routes MUST return 404 (never fake 200)
    await expect404("/this-route-does-not-exist");
    await expect404("/docs/nonexistent-component-xyz");
    await expect404("/docs/components/nonexistent-component-xyz");
  } finally {
    server.close();
  }

  if (failures.length > 0) {
    console.error(`[verify-static-routes] FAIL (${failures.length} issues):`);
    for (const f of failures.slice(0, 25)) console.error(`  - ${f}`);
    process.exit(1);
  }

  const total200 = canonicalPages200 + aliasAndSlash200 + assets200;
  console.log(
    `[verify-static-routes] PASS: ${total200} HTTP-200 requests (${canonicalPages200} distinct canonical pages + ${aliasAndSlash200} alias/trailing-slash routes + ${assets200} static assets); ${checked404} unknown routes returned genuine HTTP 404 (zero SPA fallback).`,
  );
}

main();
