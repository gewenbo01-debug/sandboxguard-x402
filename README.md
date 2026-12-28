# SandboxGuard x402 · AI Code-Execution & Agent Sandbox Escape Firewall

Deterministic sub-5ms firewall catching Node `vm`/`vm2` prototype breakouts, Python `__subclasses__`/`ctypes` RCE, exposed `/var/run/docker.sock` & `--privileged` mounts, cloud metadata `169.254.169.254` SSRF, `/proc/self/environ` credential harvesting, fork bombs, and unrestricted egress in untrusted LLM code & sandbox runner configs.

[![Glama MCP Connector](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/sandboxguard-x402/badge.svg)](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/sandboxguard-x402)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-sandboxguard-x402-8a398135/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-sandboxguard-x402-8a398135)


## Links

- **Live Web & Interactive Tester:** [sandboxguard.psyverse.fun](https://sandboxguard.psyverse.fun)
- **Streamable HTTP MCP:** `https://sandboxguard.psyverse.fun/mcp`
- **x402 Discovery:** [sandboxguard.psyverse.fun/.well-known/x402.json](https://sandboxguard.psyverse.fun/.well-known/x402.json)
- **OpenAPI 3.1:** [sandboxguard.psyverse.fun/openapi.json](https://sandboxguard.psyverse.fun/openapi.json)
- **All-96-Kit Sovereign Bundle ($59):** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)
- **GitHub:** [github.com/gewenbo01-debug/sandboxguard-x402](https://github.com/gewenbo01-debug/sandboxguard-x402)

## Paid x402 Endpoints (Base USDC `eip155:8453`)

- `POST /api/sandbox/audit-code` — `$0.002` (audit untrusted Python, JS/Node `vm2`, or Bash snippets before execution)
- `POST /api/sandbox/audit-config` — `$0.002` (audit Docker/Compose, E2B, Modal, or MCP code-runner JSON/YAML or public HTTPS/GitHub target)
- `POST /api/sandbox/harden` — `$0.003` (emit hardened sandbox runner policy + scrubbed wrapper with network isolation, cap-drop, pids/RAM/timeout caps)
- `GET /api/sandbox/fixtures` — `$0.002` (4 calibrated sandbox escape chaos fixtures)

## Zero-Network CLI & Local stdio MCP

```bash
# Run as local stdio MCP server (Claude Desktop / Cursor / OpenClaw)
npx -y github:gewenbo01-debug/sandboxguard-x402 --stdio

# Audit sample Python / vm2 / Docker sandbox escape fixtures offline
npx -y github:gewenbo01-debug/sandboxguard-x402 --audit-code --sample
npx -y github:gewenbo01-debug/sandboxguard-x402 --audit-config ./docker-compose.yml
npx -y github:gewenbo01-debug/sandboxguard-x402 --scan-dir .
```

## Self-Hosted MIT Kit ($19) or All-96-Kit Bundle ($59)

Verify a `>= $19` USDC/USDT transfer on Base, Arbitrum, Polygon, Ethereum, or Optimism to `0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C` (`gewenbo.eth`) at [sandboxguard.psyverse.fun/#kit](https://sandboxguard.psyverse.fun/#kit) or unlock all 96 self-hosted kits for `$59` at [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun).
