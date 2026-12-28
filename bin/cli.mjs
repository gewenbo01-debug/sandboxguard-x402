#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import {
  auditSandboxInput,
  generateSandboxFixtures,
  getSampleHardenPlan,
  getSampleSandboxAudit,
  hardenSandboxArtifact,
} from "../src/sandboxEngine.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--audit-code")) {
  const target = getArg("--audit-code");
  const scenario = getArg("--scenario", "python_subclass_escape");
  if (args.includes("--sample") || !target) {
    console.log(JSON.stringify(getSampleSandboxAudit(scenario), null, 2));
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const out = auditSandboxInput({ content: text, filename: path.basename(target), kind: "code" });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--audit-config")) {
  const target = getArg("--audit-config");
  const scenario = getArg("--scenario", "docker_sock_runner");
  if (args.includes("--sample") || !target) {
    console.log(JSON.stringify(getSampleSandboxAudit(scenario), null, 2));
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const out = auditSandboxInput({ content: text, filename: path.basename(target), kind: "config" });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--scan-dir")) {
  const dir = getArg("--scan-dir", ".");
  if (!fs.existsSync(dir)) {
    console.error(JSON.stringify({ ok: false, error: `Directory not found: ${dir}` }));
    process.exit(1);
  }
  const results = [];
  for (const name of fs.readdirSync(dir)) {
    const low = name.toLowerCase();
    if (!/\.(py|js|mjs|ts|sh|json|ya?ml)$/.test(low) && low !== "dockerfile") continue;
    const full = path.join(dir, name);
    if (!fs.statSync(full).isFile()) continue;
    if (!/(sandbox|runner|docker|compose|exec|vm|interpreter)/i.test(low)) continue;
    const txt = fs.readFileSync(full, "utf8");
    results.push(auditSandboxInput({ content: txt, filename: name }));
  }
  console.log(JSON.stringify({ ok: true, dir, scanned: results.length, results }, null, 2));
  if (results.some((r) => r.verdict === "BLOCK")) process.exitCode = 1;
} else if (args.includes("--harden")) {
  const target = getArg("--harden");
  if (args.includes("--sample") || !target) {
    console.log(JSON.stringify(getSampleHardenPlan("docker_sock_runner"), null, 2));
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    console.log(JSON.stringify(hardenSandboxArtifact({ content: text, filename: path.basename(target) }), null, 2));
  }
} else if (args.includes("--fixtures")) {
  console.log(JSON.stringify(generateSandboxFixtures({ scenario: getArg("--fixtures", "all") }), null, 2));
} else {
  console.log(`SandboxGuard x402 CLI (https://sandboxguard.psyverse.fun)
Usage:
  sandboxguard-x402 --stdio
  sandboxguard-x402 --audit-code <snippet.py|runner.js>
  sandboxguard-x402 --audit-code --sample [--scenario python_subclass_escape|node_vm2_breakout]
  sandboxguard-x402 --audit-config <sandbox-runner.json|docker-compose.yml>
  sandboxguard-x402 --scan-dir .
  sandboxguard-x402 --harden <sandbox-runner.json|snippet.py>
  sandboxguard-x402 --fixtures [all|python_subclass_escape|node_vm2_breakout|docker_sock_runner]`);
}
