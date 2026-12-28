import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  auditLiveSandboxUrl,
  auditSandboxInput,
  getSampleHardenPlan,
  getSampleSandboxAudit,
  hardenSandboxArtifact,
  validateSandboxInput,
} from "./sandboxEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "audit_sandbox_code",
    description:
      "Deterministic AI code-execution firewall: catches Node vm/vm2 prototype breakouts, Python __subclasses__/ctypes RCE, /proc/self/environ reads, 169.254.169.254 SSRF & fork bombs.",
    annotations: {
      title: "Sandbox Code Escape Firewall",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        content: { type: "string", maxLength: 524288, description: "Raw Python, JS/vm2, or Bash snippet to audit" },
        filename: { type: "string", description: "Filename (e.g. snippet.py, runner.js)" },
        sample: { type: "boolean", description: "Return calibrated Python __subclasses__ breakout sample audit" },
      },
    },
  },
  {
    name: "audit_sandbox_config",
    description:
      "Scan Docker/Compose/E2B/MCP code-runner configs or a public https:// config URL for /var/run/docker.sock mounts, --privileged, host PID/network, missing cap_drop & pids_limit.",
    annotations: {
      title: "Sandbox Runner Config Auditor",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        content: { type: "string", maxLength: 524288, description: "Raw Docker/Compose/E2B/MCP sandbox runner JSON or YAML" },
        url: { type: "string", format: "uri", description: "Optional public https:// config URL to fetch safely and audit" },
        filename: { type: "string", description: "Filename (e.g. sandbox-runner.json, docker-compose.yml)" },
        sample: { type: "boolean", description: "Return calibrated privileged docker.sock runner sample audit" },
      },
    },
  },
  {
    name: "harden_sandbox_runner",
    description:
      "Audit untrusted code or sandbox runner config and emit a hardened non-root, read-only, cap_drop ALL, network=none, pids/RAM/timeout bounded policy.",
    annotations: {
      title: "Sandbox Runner Auto-Hardener",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        content: { type: "string", maxLength: 524288, description: "Raw sandbox runner JSON/YAML or code snippet" },
        filename: { type: "string", description: "Filename (default sandbox-runner.json)" },
        sample: { type: "boolean", description: "Return calibrated sandbox auto-hardening plan sample" },
      },
    },
  },
  {
    name: "get_sandboxguard_health",
    description: "Check SandboxGuard x402 service health, Base USDC treasury address, and deterministic rule engine status.",
    annotations: {
      title: "SandboxGuard Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

async function runWithOptionalX402({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const paymentPayload = extractPaymentHeader(headers);
  if (paymentPayload) {
    const resourceUrl = `${baseUrl}${pathname}`;
    const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
    if (!settled.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description })) }],
      };
    }
  }
  const out = await runner();
  return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  const { id, method, params } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_LIST });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    if (name === "get_sandboxguard_health") {
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                ok: true,
                service: SERVICE_ID,
                version: SERVICE_VERSION,
                canonicalUrl: CANONICAL_URL,
                tools: TOOL_LIST.length,
                rules: 10,
                pricingUsd: { auditCode: 0.002, auditConfig: 0.002, harden: 0.003, fixtures: 0.002 },
              },
              null,
              2
            ),
          },
        ],
      });
    }

    if (name === "audit_sandbox_code") {
      if (!args.sample && !args.content) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: "Provide content or set sample=true." }],
        });
      }
      const validationErr = args.content ? validateSandboxInput({ content: args.content }) : null;
      if (validationErr) return jsonRpcResult(id, { isError: true, content: [{ type: "text", text: validationErr }] });
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/sandbox/audit-code",
        amountAtomic: PRICING.auditCodeAtomic,
        description: "AI Code-Execution Snippet Sandbox Escape Audit",
        runner: async () =>
          args.sample
            ? getSampleSandboxAudit("python_subclass_escape")
            : auditSandboxInput({ content: args.content, filename: args.filename || "snippet.py", kind: "code" }),
      });
      return jsonRpcResult(id, res);
    }

    if (name === "audit_sandbox_config") {
      if (!args.sample && !args.content && !args.url) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: "Provide content, url, or set sample=true." }],
        });
      }
      const validationErr = validateSandboxInput({
        ...(args.content !== undefined ? { content: args.content } : {}),
        ...(args.url !== undefined ? { url: args.url } : {}),
      });
      if (validationErr) return jsonRpcResult(id, { isError: true, content: [{ type: "text", text: validationErr }] });
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/sandbox/audit-config",
        amountAtomic: PRICING.auditConfigAtomic,
        description: "Docker/E2B/MCP Sandbox Runner Config Audit",
        runner: async () => {
          if (args.url) return auditLiveSandboxUrl(args.url);
          if (args.sample) return getSampleSandboxAudit("docker_sock_runner");
          return auditSandboxInput({
            content: args.content,
            filename: args.filename || "sandbox-runner.json",
            kind: "config",
          });
        },
      });
      return jsonRpcResult(id, res);
    }

    if (name === "harden_sandbox_runner") {
      if (!args.sample && !args.content) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: "Provide content or set sample=true." }],
        });
      }
      const validationErr = args.content ? validateSandboxInput({ content: args.content }) : null;
      if (validationErr) return jsonRpcResult(id, { isError: true, content: [{ type: "text", text: validationErr }] });
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/sandbox/harden",
        amountAtomic: PRICING.hardenAtomic,
        description: "Deterministic Sandbox Runner Auto-Hardening Plan",
        runner: async () =>
          args.sample
            ? getSampleHardenPlan("docker_sock_runner")
            : hardenSandboxArtifact({ content: args.content, filename: args.filename || "sandbox-runner.json" }),
      });
      return jsonRpcResult(id, res);
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
