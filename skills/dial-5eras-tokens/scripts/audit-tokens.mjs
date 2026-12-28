#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const targetDir = process.argv[2] || "packages/ui/src/components";
const absDir = path.resolve(process.cwd(), targetDir);

if (!fs.existsSync(absDir)) {
  console.error(`[dial-audit] Directory not found: ${absDir}`);
  process.exit(1);
}

const issues = [];
for (const file of fs.readdirSync(absDir)) {
  if (!file.endsWith(".tsx")) continue;
  const full = path.join(absDir, file);
  const src = fs.readFileSync(full, "utf8");
  if (/image-rendering:\s*pixelated/i.test(src)) {
    issues.push(`${file}: forbidden pixel-art CSS detected`);
  }
  const hexMatches = src.match(/className="[^"]*#[0-9a-fA-F]{3,8}[^"]*"/g);
  if (hexMatches) {
    issues.push(`${file}: hardcoded hex color inside className (${hexMatches.length} hit(s))`);
  }
}

if (issues.length > 0) {
  console.log(`[dial-audit] Found ${issues.length} issue(s):`);
  for (const i of issues) console.log(`  - ${i}`);
  process.exit(1);
}

console.log(`[dial-audit] PASS — ${targetDir} uses semantic --dial-* tokens cleanly.`);
