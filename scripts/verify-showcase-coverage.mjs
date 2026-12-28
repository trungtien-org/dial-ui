#!/usr/bin/env node
/**
 * Automated 100% Live Registry Showcase Coverage Verification
 *
 * Verifies that EVERY `registry:ui` and `registry:block` item in
 * apps/web/public/r/registry.json has a registered live interactive demo
 * in apps/web/src/catalog/*.tsx (0 items missed).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const REGISTRY_PATH = path.join(ROOT, "apps", "web", "public", "r", "registry.json");
const CATALOG_DIR = path.join(ROOT, "apps", "web", "src", "catalog");

function main() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    console.error(`[verify-showcase-coverage] FAIL: Registry not found at ${REGISTRY_PATH}`);
    process.exit(1);
  }

  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  const requiredItems = registry.items.filter(
    (item) => item.type === "registry:ui" || item.type === "registry:block",
  );
  const requiredSlugs = new Set(requiredItems.map((i) => i.name));

  const catalogFiles = fs
    .readdirSync(CATALOG_DIR)
    .filter((f) => f.endsWith(".tsx"))
    .sort();

  const foundSlugs = new Set();
  const duplicates = [];

  for (const file of catalogFiles) {
    const content = fs.readFileSync(path.join(CATALOG_DIR, file), "utf8");
    const matches = content.matchAll(/\bslug:\s*["']([^"']+)["']/g);
    for (const m of matches) {
      const slug = m[1];
      if (foundSlugs.has(slug)) duplicates.push(slug);
      foundSlugs.add(slug);
    }
  }

  const missing = [...requiredSlugs].filter((s) => !foundSlugs.has(s)).sort();
  const extra = [...foundSlugs].filter((s) => !requiredSlugs.has(s)).sort();

  if (missing.length > 0 || extra.length > 0 || duplicates.length > 0) {
    console.error("[verify-showcase-coverage] FAIL:");
    if (missing.length > 0) {
      console.error(`  Missing live demos (${missing.length}): ${missing.join(", ")}`);
    }
    if (extra.length > 0) {
      console.error(`  Unknown/stale showcase slugs (${extra.length}): ${extra.join(", ")}`);
    }
    if (duplicates.length > 0) {
      console.error(`  Duplicate showcase slugs (${duplicates.length}): ${duplicates.join(", ")}`);
    }
    process.exit(1);
  }

  console.log(
    `[verify-showcase-coverage] PASS: ${foundSlugs.size} / ${requiredSlugs.size} registry:ui & registry:block items live in apps/web (100.0% coverage, total registry items: ${registry.items.length})`,
  );
}

main();
