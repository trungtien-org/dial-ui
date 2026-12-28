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

function runCli(args, stdinText = "") {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI_BIN, ...args], {
      cwd: REPO_ROOT,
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

test("CLI init + list + add dry-run work against local registry", async () => {
  if (!fs.existsSync(CLI_BIN) || !fs.existsSync(path.join(REGISTRY_DIR, "registry.json"))) {
    return;
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dial-ui-cli-"));
  try {
    const initRes = await runCli(["init", "--cwd", tmp, "--registry", REGISTRY_DIR]);
    assert.equal(initRes.code, 0, initRes.stderr);
    assert.ok(fs.existsSync(path.join(tmp, "components.json")));

    const listRes = await runCli(["list", "--cwd", tmp, "--registry", REGISTRY_DIR]);
    assert.equal(listRes.code, 0, listRes.stderr);
    assert.match(listRes.stdout, /rotary-knob/);

    const addRes = await runCli(["add", "rotary-knob", "--cwd", tmp, "--registry", REGISTRY_DIR, "--dry-run"]);
    assert.equal(addRes.code, 0, addRes.stderr);
    assert.match(addRes.stdout, /rotary-knob\.tsx/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("MCP stdio server responds to initialize, tools/list, and list_themes_and_tokens", async () => {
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
  ].join("\n") + "\n";

  const res = await runCli(["mcp", "--cwd", REPO_ROOT], messages);
  assert.equal(res.code, 0, res.stderr);

  const lines = res.stdout.trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(lines.length, 4);
  assert.equal(lines[0].result.serverInfo.name, "dial-ui-mcp");
  assert.equal(lines[0].result.serverInfo.version, "2.0.0");
  assert.ok(lines[1].result.tools.some((t) => t.name === "list_components"));
  assert.match(lines[2].result.content[0].text, /oscilloscope/);
  const listPayload = JSON.parse(lines[3].result.content[0].text);
  assert.ok(listPayload.total >= 95, `Expected >= 95 registry items, got ${listPayload.total}`);
  const names = new Set(listPayload.items.map((i) => i.name));
  for (const expected of ["action-button", "data-table", "ai-agent-card", "hardware-404", "save-slots"]) {
    assert.ok(names.has(expected), `Missing v2.0 registry item: ${expected}`);
  }
});
