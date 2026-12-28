import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { routeRequest } from "../src/router.js";
import {
  auditSandboxInput,
  generateSandboxFixtures,
  getSampleSandboxAudit,
  hardenSandboxArtifact,
  validateSandboxInput,
} from "../src/sandboxEngine.js";
import { buildZipBuffer, evaluateTransferReceipt, signKitToken, verifyKitToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// 1. Deterministic engine checks across Python __subclasses__, Node vm2, docker.sock & hardened baseline
const pyAudit = getSampleSandboxAudit("python_subclass_escape");
assert.equal(pyAudit.verdict, "BLOCK");
assert.equal(pyAudit.kind, "code");
assert.ok(pyAudit.findings.some((f) => f.ruleId === "SG-02"));
assert.ok(pyAudit.findings.some((f) => f.ruleId === "SG-04"));
assert.ok(pyAudit.findings.some((f) => f.ruleId === "SG-05"));
assert.ok(pyAudit.findings.some((f) => f.ruleId === "SG-08"));

const vm2Audit = getSampleSandboxAudit("node_vm2_breakout");
assert.equal(vm2Audit.verdict, "BLOCK");
assert.equal(vm2Audit.kind, "code");
assert.ok(vm2Audit.findings.some((f) => f.ruleId === "SG-01"));
assert.ok(vm2Audit.findings.some((f) => f.ruleId === "SG-05"));
assert.ok(vm2Audit.findings.some((f) => f.ruleId === "SG-08"));

const dockerAudit = getSampleSandboxAudit("docker_sock_runner");
assert.equal(dockerAudit.verdict, "BLOCK");
assert.equal(dockerAudit.kind, "config");
assert.ok(dockerAudit.findings.some((f) => f.ruleId === "SG-03"));
assert.ok(dockerAudit.findings.some((f) => f.ruleId === "SG-06"));
assert.ok(dockerAudit.findings.some((f) => f.ruleId === "SG-10"));

const cleanAudit = getSampleSandboxAudit("hardened_sandbox_baseline");
assert.equal(cleanAudit.verdict, "ALLOW");
assert.equal(cleanAudit.riskScore, 0);
assert.equal(cleanAudit.readinessScore, 100);

const hConfig = hardenSandboxArtifact({
  content: JSON.stringify({
    runner: "unsafe",
    user: "root",
    privileged: true,
    volumes: ["/var/run/docker.sock:/var/run/docker.sock"],
  }),
  filename: "sandbox-runner.json",
});
assert.ok(!hConfig.hardenedContent.includes("docker.sock"));
assert.ok(hConfig.hardenedContent.includes('"network": "none"'));
assert.equal(hConfig.postAudit.verdict, "ALLOW");
assert.equal(hConfig.postAudit.readinessScore, 100);

const hCode = hardenSandboxArtifact({
  content: `payload = ().__class__.__base__.__subclasses__()\nmeta = "http://169.254.169.254/latest"\n`,
  filename: "snippet.py",
});
assert.ok(!hCode.hardenedContent.includes("169.254.169.254"));
assert.ok(hCode.postAudit.readinessScore > hCode.preAudit.readinessScore);

const fixtures = generateSandboxFixtures({ scenario: "all" });
assert.equal(fixtures.fixturesCount, 4);

assert.ok(validateSandboxInput({ url: "http://169.254.169.254/latest/meta-data" }));
assert.ok(validateSandboxInput({ repo: "http://127.0.0.1/a/b" }));
assert.equal(validateSandboxInput({ repo: "gewenbo01-debug/sandboxguard-x402" }), null);

// 2. ZIP & HMAC & Multi-Chain ERC20 receipt verification
const zipBuf = buildZipBuffer();
assert.equal(zipBuf.readUInt32LE(0), 0x04034b50);
const tok = signKitToken({ txHash: "0x" + "e".repeat(64), chain: "base", symbol: "USDC", amountUsd: 19 });
assert.equal(verifyKitToken(tok).valid, true);
assert.equal(verifyKitToken(tok + "x").valid, false);

const arbReceipt = {
  status: "0x1",
  logs: [
    {
      address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
      topics: [
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
        "0x" + "0".repeat(64),
        "0x000000000000000000000000240c74a953fc04fe8cd713c68b53e94d9b449f8c",
      ],
      data: "0x" + (19000000).toString(16).padStart(64, "0"),
    },
  ],
};
assert.equal(evaluateTransferReceipt({ receipt: arbReceipt, chainKey: "arbitrum" }).ok, true);

// 3. HTTP server & x402 / MCP integration checks
const server = http.createServer((req, res) => routeRequest(req, res));
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  const getPaths = [
    "/",
    "/icon.svg",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/.well-known/x402.json",
    "/.well-known/mcp.json",
    "/openapi.json",
    "/api/health",
    "/api/sample/code",
    "/api/sample/config",
    "/api/sample/harden",
    "/api/sample/fixtures",
    "/api/kit-manifest",
    "/api/sample-kit",
    "/badge.svg",
    "/report",
    "/guides/stop-node-vm2-and-vm-prototype-sandbox-escapes",
  ];
  for (const p of getPaths) {
    const r = await fetch(`${base}${p}`);
    assert.equal(r.status, 200, `GET ${p} failed with ${r.status}`);
    const hr = await fetch(`${base}${p}`, { method: "HEAD" });
    assert.equal(hr.status, 200, `HEAD ${p} failed with ${hr.status}`);
  }

  const paidRoutes = [
    ["POST", "/api/sandbox/audit-code"],
    ["POST", "/api/sandbox/audit-config"],
    ["POST", "/api/sandbox/harden"],
    ["GET", "/api/sandbox/fixtures"],
  ];
  for (const [method, p] of paidRoutes) {
    const r = await fetch(`${base}${p}`, { method });
    assert.equal(r.status, 402, `${method} ${p} expected 402, got ${r.status}`);
    assert.ok(r.headers.get("payment-required"), `${p} missing PAYMENT-REQUIRED header`);
    const body = await r.json();
    assert.equal(body.x402Version, 2);
    assert.ok(body.extensions?.bazaar?.discoverable);
  }

  const previewRes = await fetch(`${base}/api/preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: "().__class__.__base__.__subclasses__()", filename: "snippet.py" }),
  });
  assert.equal(previewRes.status, 200);
  const previewJson = await previewRes.json();
  assert.equal(previewJson.verdict, "BLOCK");

  const mcpInit = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
  });
  assert.equal(mcpInit.status, 200);
  const mcpToolsRes = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
  });
  const mcpTools = await mcpToolsRes.json();
  assert.equal(mcpTools.result.tools.length, 4);
  assert.ok(mcpTools.result.tools.every((t) => t.annotations?.readOnlyHint === true));
} finally {
  server.close();
}

// 4. CLI stdio & sample audit smoke test
const cliAudit = spawnSync("node", [path.join(ROOT, "bin/cli.mjs"), "--audit-code", "--sample"], {
  encoding: "utf8",
});
assert.equal(cliAudit.status, 0);
assert.equal(JSON.parse(cliAudit.stdout).verdict, "BLOCK");

const cliStdio = spawnSync("node", [path.join(ROOT, "bin/cli.mjs"), "--stdio"], {
  input: `${JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} })}\n`,
  encoding: "utf8",
});
assert.equal(cliStdio.status, 0);
assert.equal(JSON.parse(cliStdio.stdout.trim()).result.tools.length, 4);

console.log("All SandboxGuard x402 tests passed!");
