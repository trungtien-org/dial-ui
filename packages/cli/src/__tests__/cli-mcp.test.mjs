import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_DIR = path.resolve(__dirname, "../..");
const REPO_ROOT = path.resolve(CLI_DIR, "../..");
const CLI_BIN = path.join(CLI_DIR, "dist", "index.js");
const REGISTRY_DIR = path.join(REPO_ROOT, "apps", "web", "public", "r");
const CLI_PKG = JSON.parse(fs.readFileSync(path.join(CLI_DIR, "package.json"), "utf8"));

function runCli(args, stdinText = "", cwd = REPO_ROOT) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI_BIN, ...args], {
      cwd,
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stdout, stderr }));
    if (stdinText) child.stdin.write(stdinText);
    child.stdin.end();
  });
}

test("CLI --version matches package.json (2.4.0)", async () => {
  if (!fs.existsSync(CLI_BIN)) return;
  const res = await runCli(["--version"], "", os.tmpdir());
  assert.equal(res.code, 0, res.stderr);
  assert.equal(res.stdout.trim(), CLI_PKG.version);
});

test("CLI works standalone from /tmp outside monorepo (list, skill list, add dry-run)", async () => {
  if (!fs.existsSync(CLI_BIN)) return;

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dial-ui-cli-out-of-repo-"));
  try {
    const listRes = await runCli(["list"], "", tmp);
    assert.equal(listRes.code, 0, listRes.stderr);
    assert.match(listRes.stdout, /rotary-knob/);
    assert.match(listRes.stdout, /field-recorder/);

    const skillRes = await runCli(["skill", "list"], "", tmp);
    assert.equal(skillRes.code, 0, skillRes.stderr);
    assert.match(skillRes.stdout, /8 total/);
    assert.match(skillRes.stdout, /dial-tactile-knobs/);

    const initRes = await runCli(["init", "--cwd", tmp], "", tmp);
    assert.equal(initRes.code, 0, initRes.stderr);
    assert.ok(fs.existsSync(path.join(tmp, "components.json")));

    const addRes = await runCli(["add", "field-recorder", "--cwd", tmp, "--dry-run"], "", tmp);
    assert.equal(addRes.code, 0, addRes.stderr);
    assert.match(addRes.stdout, /field-recorder\.tsx/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("MCP stdio server works standalone from /tmp and returns 114+ components and 8 skills", async () => {
  if (!fs.existsSync(CLI_BIN)) return;

  const messages = [
    JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    JSON.stringify({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "list_themes_and_tokens", arguments: {} },
    }),
    JSON.stringify({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "list_components", arguments: { group: "all" } },
    }),
    JSON.stringify({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "list_skills", arguments: {} },
    }),
    JSON.stringify({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: { name: "get_skill", arguments: { slug: "dial-tactile-knobs" } },
    }),
  ].join("\n") + "\n";

  const res = await runCli(["mcp", "--cwd", os.tmpdir()], messages, os.tmpdir());
  assert.equal(res.code, 0, res.stderr);

  const lines = res.stdout.trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(lines.length, 6);
  assert.equal(lines[0].result.serverInfo.name, "dial-ui-mcp");
  assert.equal(lines[0].result.serverInfo.version, CLI_PKG.version);
  assert.ok(lines[1].result.tools.some((t) => t.name === "list_components"));
  assert.match(lines[2].result.content[0].text, /oscilloscope/);

  const listPayload = JSON.parse(lines[3].result.content[0].text);
  assert.ok(listPayload.total >= 118, `Expected >= 118 registry items, got ${listPayload.total}`);
  const names = new Set(listPayload.items.map((i) => i.name));
  for (const expected of [
    "field-recorder",
    "xy-pad",
    "channel-strip",
    "transport-bar",
    "modulation-matrix",
    "action-button",
    "data-table",
    "ai-agent-card",
    "hardware-404",
    "save-slots",
    "segmented-control",
    "number-stepper",
    "status-dot",
    "callout",
    "copy-field",
    "inline-edit",
    "avatar-group",
    "rating",
    "sparkline",
    "slide-to-confirm",
    "color-swatch-picker",
    "empty-state",
  ]) {
    assert.ok(names.has(expected), `Missing registry item: ${expected}`);
  }

  const skillsPayload = JSON.parse(lines[4].result.content[0].text);
  assert.equal(skillsPayload.total, 8, `Expected 8 skills from /tmp, got ${skillsPayload.total}`);
  assert.match(lines[5].result.content[0].text, /RotaryKnob/);
});

test("Registry JSON integrity: 0 relative ../ imports, 100% full-URL registryDependencies, valid deps", () => {
  if (!fs.existsSync(REGISTRY_DIR)) return;
  const files = fs
    .readdirSync(REGISTRY_DIR)
    .filter((f) => f.endsWith(".json") && f !== "registry.json");

  assert.ok(files.length >= 118, `Expected >= 118 registry JSON files, got ${files.length}`);

  for (const file of files) {
    const item = JSON.parse(fs.readFileSync(path.join(REGISTRY_DIR, file), "utf8"));
    for (const depUrl of item.registryDependencies ?? []) {
      assert.match(
        depUrl,
        /^https:\/\/trungtien-org\.github\.io\/dial-ui\/r\/[a-z0-9-]+\.json$/,
        `Invalid non-URL registryDependency "${depUrl}" in ${file}`,
      );
      const depSlug = depUrl.split("/r/")[1];
      assert.ok(
        fs.existsSync(path.join(REGISTRY_DIR, depSlug)),
        `Broken registryDependency target ${depSlug} referenced by ${file}`,
      );
    }

    for (const f of item.files ?? []) {
      if (f.path.endsWith(".css")) continue;
      assert.doesNotMatch(
        f.content,
        /(?:from|import)\s+["']\.\.\//,
        `Relative "../" import leaked in ${file} (${f.path})`,
      );
      if (/from\s+["']@base-ui\/react/.test(f.content)) {
        assert.ok(
          (item.dependencies ?? []).includes("@base-ui/react"),
          `Missing @base-ui/react dependency in ${file}`,
        );
      }
      if (/from\s+["']class-variance-authority["']/.test(f.content)) {
        assert.ok(
          (item.dependencies ?? []).includes("class-variance-authority"),
          `Missing class-variance-authority dependency in ${file}`,
        );
      }
    }
  }
});
