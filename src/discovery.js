import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SANDBOXGUARD_GUIDES,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import {
  generateSandboxFixtures,
  getSampleHardenPlan,
  getSampleSandboxAudit,
} from "./sandboxEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/sandbox/audit-code`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Deterministic AI code-execution firewall: catches Node vm2 prototype breakouts, Python __subclasses__/ctypes RCE, /proc/self/environ reads & fork bombs ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.auditCodeAtomic,
        "AI Code-Execution Snippet Sandbox Escape Audit ($0.002 Base USDC)",
        `${baseUrl}/api/sandbox/audit-code`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/sandbox/audit-config`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Deterministic Docker, E2B, Modal & MCP runner config firewall: catches /var/run/docker.sock mounts, --privileged, host PID/network, missing cap_drop & pids_limit ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.auditConfigAtomic,
        "Docker/E2B/MCP Sandbox Runner Config Audit ($0.002 Base USDC)",
        `${baseUrl}/api/sandbox/audit-config`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/sandbox/harden`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Auto-scrub sandbox escape vectors or emit a hardened non-root, read-only, cap_drop ALL, network=none, pids/RAM/timeout bounded runner config ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.hardenAtomic,
        "Deterministic Sandbox Runner Auto-Hardening Plan ($0.003 Base USDC)",
        `${baseUrl}/api/sandbox/harden`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/sandbox/fixtures`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Generate 4 calibrated Python __subclasses__, Node vm2 breakout, privileged docker.sock & hardened baseline chaos fixtures ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated AI Sandbox Escape Chaos Fixtures ($0.002 Base USDC)",
        `${baseUrl}/api/sandbox/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Deterministic AI Code-Execution & Agent Sandbox Escape Firewall`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/code`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "AI code-execution sandbox firewall catching Node vm2 prototype breakouts, Python __subclasses__ RCE, docker.sock mounts, 169.254.169.254 SSRF & fork bombs via x402 ($0.002), Streamable HTTP MCP & CLI.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
    x402: {
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      endpoints: [
        { path: "/api/sandbox/audit-code", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.auditCodeAtomic },
        { path: "/api/sandbox/audit-config", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.auditConfigAtomic },
        { path: "/api/sandbox/harden", method: "POST", priceUsd: "0.003", amountAtomic: PRICING.hardenAtomic },
        { path: "/api/sandbox/fixtures", method: "GET", priceUsd: "0.002", amountAtomic: PRICING.fixturesAtomic },
      ],
    },
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sampleCode = getSampleSandboxAudit("python_subclass_escape");
  const sampleConfig = getSampleSandboxAudit("docker_sock_runner");
  const sampleHarden = getSampleHardenPlan("docker_sock_runner");
  const sampleFixtures = generateSandboxFixtures({ scenario: "all" });

  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Deterministic AI Code-Execution & Agent Sandbox Escape Firewall (Node vm2, Python exec, Docker/E2B/Modal runners) via x402 ($0.002) & MCP.",
      contact: { name: "Psyverse", url: PAYMENT_PORTAL },
      "x-guidance": `1. Test FREE /api/health, /api/sample/code, /api/sample/config, /api/sample/harden, /api/sample/fixtures, or /mcp first. 2. Paid x402 routes require EIP-3009 Base USDC to ${PAY_TO_ADDRESS} via PAYMENT-SIGNATURE ($0.002-$0.003). 3. Self-host the $19 SandboxGuard Kit via POST /api/verify-tx.`,
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health and endpoint pricing",
          security: [],
          responses: { "200": { description: "Healthy service status JSON" } },
        },
      },
      "/api/sample/code": {
        get: {
          operationId: "getSampleCodeAudit",
          summary: "Free calibrated Python __subclasses__ & Node vm2 escape audit sample",
          security: [],
          responses: { "200": { description: "Deterministic code sandbox audit JSON" } },
        },
      },
      "/api/sample/config": {
        get: {
          operationId: "getSampleConfigAudit",
          summary: "Free calibrated Docker socket & privileged runner audit sample",
          security: [],
          responses: { "200": { description: "Deterministic sandbox runner config audit JSON" } },
        },
      },
      "/api/sample/harden": {
        get: {
          operationId: "getSampleSandboxHarden",
          summary: "Free calibrated sandbox auto-hardening plan",
          security: [],
          responses: { "200": { description: "Auto-hardening plan JSON" } },
        },
      },
      "/api/sample/fixtures": {
        get: {
          operationId: "getSampleSandboxFixtures",
          summary: "Free calibrated sandbox escape chaos fixtures",
          security: [],
          responses: { "200": { description: "Chaos fixtures JSON" } },
        },
      },
      "/api/sandbox/audit-code": {
        post: {
          operationId: "auditSandboxCode",
          summary: "Audit untrusted Python, JS/vm2, or Bash code for sandbox escapes, SSRF & fork bombs ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.002",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    content: { type: "string" },
                    filename: { type: "string" },
                    repo: { type: "string" },
                  },
                },
                example: {
                  content: "().__class__.__base__.__subclasses__()",
                  filename: "snippet.py",
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Deterministic code sandbox audit JSON",
              content: { "application/json": { example: sampleCode } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/sandbox/audit-config": {
        post: {
          operationId: "auditSandboxConfig",
          summary: "Audit Docker/Compose/E2B/MCP runner config for docker.sock, privileged mode & missing caps ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.002",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    content: { type: "string" },
                    url: { type: "string" },
                    filename: { type: "string" },
                  },
                },
                example: {
                  content: '{"privileged":true,"volumes":["/var/run/docker.sock:/var/run/docker.sock"]}',
                  filename: "sandbox-runner.json",
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Deterministic runner config audit JSON",
              content: { "application/json": { example: sampleConfig } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/sandbox/harden": {
        post: {
          operationId: "hardenSandboxRunner",
          summary: "Scrub escape vectors or emit non-root read-only network=none sandbox runner policy ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.003",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    content: { type: "string" },
                    filename: { type: "string" },
                  },
                },
                example: {
                  content: '{"privileged":true,"user":"root"}',
                  filename: "sandbox-runner.json",
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Hardened sandbox runner policy JSON",
              content: { "application/json": { example: sampleHarden } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/sandbox/fixtures": {
        get: {
          operationId: "getSandboxFixtures",
          summary: "Generate calibrated AI sandbox escape chaos fixtures ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.002",
            currency: "USDC",
            network: "eip155:8453",
          },
          responses: {
            "200": {
              description: "AI sandbox escape chaos fixtures JSON",
              content: { "application/json": { example: sampleFixtures } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Deterministic sub-5ms AI Code-Execution & Agent Sandbox Escape Firewall for Node vm/vm2, Python exec, Docker/E2B/Modal & MCP runners (Base USDC x402 + Streamable HTTP MCP + Zero-Network CLI).

- Live Web: ${baseUrl}/
- Remote MCP: ${baseUrl}/mcp
- x402 Discovery: ${baseUrl}/.well-known/x402.json
- OpenAPI 3.1: ${baseUrl}/openapi.json
- GitHub: ${GITHUB_REPO_URL}
- CLI: npx -y github:gewenbo01-debug/sandboxguard-x402 --audit-code --sample

## Free Endpoints
- GET ${baseUrl}/api/health
- GET ${baseUrl}/api/sample/code
- GET ${baseUrl}/api/sample/config
- GET ${baseUrl}/api/sample/harden
- GET ${baseUrl}/api/sample/fixtures
- GET ${baseUrl}/api/sample-kit

## Paid x402 Endpoints (Base USDC eip155:8453 -> ${PAY_TO_ADDRESS})
- POST ${baseUrl}/api/sandbox/audit-code ($0.002)
- POST ${baseUrl}/api/sandbox/audit-config ($0.002)
- POST ${baseUrl}/api/sandbox/harden ($0.003)
- GET ${baseUrl}/api/sandbox/fixtures ($0.002)

## Guides
${SANDBOXGUARD_GUIDES.map((g) => `- ${baseUrl}/guides/${g.slug}: ${g.title}`).join("\n")}
`;
}
