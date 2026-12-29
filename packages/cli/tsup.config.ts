import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "tsup";

const pkg = JSON.parse(fs.readFileSync(path.resolve("package.json"), "utf8"));
const ROOT = path.resolve("../..");

function copyDirRecursive(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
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

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node22",
  clean: true,
  dts: false,
  define: {
    __DIAL_CLI_VERSION__: JSON.stringify(pkg.version),
  },
  banner: {
    js: "#!/usr/bin/env node",
  },
  async onSuccess() {
    const assetsDir = path.resolve("dist/assets");
    fs.rmSync(assetsDir, { recursive: true, force: true });
    fs.mkdirSync(assetsDir, { recursive: true });

    const registrySrc = path.join(ROOT, "apps", "web", "public", "r");
    const llmsSrc = path.join(ROOT, "apps", "web", "public", "llms.txt");
    const skillsSrc = path.join(ROOT, "skills");

    copyDirRecursive(registrySrc, path.join(assetsDir, "r"));
    if (fs.existsSync(llmsSrc)) {
      fs.copyFileSync(llmsSrc, path.join(assetsDir, "llms.txt"));
    }
    copyDirRecursive(skillsSrc, path.join(assetsDir, "skills"));
  },
});
