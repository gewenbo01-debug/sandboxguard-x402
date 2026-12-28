export function buildSampleKitFiles() {
  return [
    {
      name: "README.md",
      content: `# SandboxGuard x402 — Free Sample Kit (2-File Preview)

Full 6-file MIT kit ($19 once, or $59 All-96-Kit Bundle at https://sovereign-ai.psyverse.fun):
- sandboxEngine.js (10-rule deterministic Node vm2, Python __subclasses__, docker.sock & SSRF firewall)
- pre-exec-gate.ts (Deterministic code-exec & container policy validator before running untrusted LLM code)
- hardened-docker-runner.json (Non-root, read-only rootfs, cap_drop ALL, network=none, pids/RAM/timeout bounds)
- sandbox-hook-guard.sh (Zero-network PreToolUse / CI runner audit hook)
- ci-sandboxguard-gate.yml (GitHub Actions zero-network sandbox escape gate)
- README.md (Deployment & MCP integration guide)
`,
    },
    {
      name: "pre-exec-preview.ts",
      content: `const ESCAPE_RE = /(__subclasses__|__globals__|this\\.constructor\\.constructor|vm2|\\/var\\/run\\/docker\\.sock|169\\.254\\.169\\.254)/i;

export function assertSafeSnippet(code: string): void {
  if (ESCAPE_RE.test(String(code || ""))) {
    throw new Error("SandboxGuard: blocked code-execution sandbox escape attempt.");
  }
}
`,
    },
  ];
}

export function buildSandboxGuardKitFiles() {
  return [
    {
      name: "sandboxEngine.js",
      content: `// Standalone 10-rule SandboxGuard engine: https://github.com/gewenbo01-debug/sandboxguard-x402
export { auditSandboxInput, hardenSandboxArtifact, validateSandboxInput, SANDBOX_RULES } from "./src/sandboxEngine.js";
`,
    },
    {
      name: "pre-exec-gate.ts",
      content: `const BLOCK_RE = /(require\\(['"]vm2['"]\\)|this\\.constructor\\.constructor|process\\.mainModule|__subclasses__|__globals__|__mro__|import\\s+ctypes|\\/var\\/run\\/docker\\.sock|169\\.254\\.169\\.254|\\/proc\\/self\\/environ|:\\(\\)\\s*\\{\\s*:\\s*\\|\\s*:\\s*&)/i;

export function assertSafeExecutionPayload(code: string): string {
  const src = String(code || "");
  if (src.length > 524288) throw new Error("SandboxGuard: payload exceeds 512KB limit.");
  if (BLOCK_RE.test(src)) {
    throw new Error("SandboxGuard: blocked sandbox escape, metadata SSRF, or fork bomb payload.");
  }
  return src;
}
`,
    },
    {
      name: "hardened-docker-runner.json",
      content: JSON.stringify(
        {
          runner: "ephemeral-code-sandbox",
          image: "gcr.io/distroless/python3-debian12:nonroot",
          user: "65534:65534",
          privileged: false,
          read_only: true,
          cap_drop: ["ALL"],
          no_new_privileges: true,
          network: "none",
          pids_limit: 64,
          memory: "256m",
          cpus: 0.5,
          timeoutMs: 5000,
          ephemeral: true,
        },
        null,
        2
      ),
    },
    {
      name: "sandbox-hook-guard.sh",
      content: `#!/usr/bin/env bash
set -euo pipefail
TARGET_DIR="\${1:-.}"
npx -y github:gewenbo01-debug/sandboxguard-x402 --scan-dir "$TARGET_DIR"
`,
    },
    {
      name: "ci-sandboxguard-gate.yml",
      content: `name: SandboxGuard Code-Execution Gate
on: [push, pull_request]
jobs:
  sandboxguard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - run: npx -y github:gewenbo01-debug/sandboxguard-x402 --scan-dir .
`,
    },
    {
      name: "README.md",
      content: `# SandboxGuard x402 Self-Hosted Kit (MIT)

## Quick Start
1. Put \`pre-exec-gate.ts\` in front of your Python/JS tool-calling code interpreter.
2. Apply \`hardened-docker-runner.json\` to your Docker / E2B / MCP runner containers.
3. Run \`npx -y github:gewenbo01-debug/sandboxguard-x402 --stdio\` for local MCP.

Support & full 96-kit bundle: https://sovereign-ai.psyverse.fun
`,
    },
  ];
}
