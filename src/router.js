import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CANONICAL_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SANDBOXGUARD_GUIDES,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { buildLlmsTxt, buildMcpManifest, buildOpenApiSpec, buildX402Catalog } from "./discovery.js";
import { MCP_TOOLS, handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import {
  auditLiveSandboxUrl,
  auditPublicGithubRepo,
  auditSandboxInput,
  generateSandboxFixtures,
  getSampleHardenPlan,
  getSampleSandboxAudit,
  hardenSandboxArtifact,
  validateSandboxInput,
} from "./sandboxEngine.js";
import {
  buildSampleZipBuffer,
  buildZipBuffer,
  getKitManifest,
  verifyKitToken,
  verifyOnChainStablecoinOrder,
} from "./txVerifier.js";
import {
  buildCompactPaymentHeader,
  buildPaymentRequiredBody,
  encodeBase64Json,
  extractPaymentHeader,
  verifyAndSettleX402,
} from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function sendRaw(req, res, statusCode, body, headers = {}) {
  res.writeHead(statusCode, corsHeaders(headers));
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(body);
}

function sendJson(req, res, statusCode, data, extraHeaders = {}) {
  sendRaw(req, res, statusCode, JSON.stringify(data, null, 2), {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
}

function sendHtml(req, res, statusCode, html) {
  sendRaw(req, res, statusCode, html, {
    "Content-Type": "text/html; charset=utf-8",
  });
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (host.includes("sandboxguard.psyverse.fun")) return CANONICAL_URL;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (host.startsWith("127.0.0.1") || host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function handlePaidX402Route({
  req,
  res,
  baseUrl,
  amountAtomic,
  description,
  bazaarMeta,
  validateInput,
  runner,
}) {
  const resourceUrl = `${baseUrl}${new URL(req.url, baseUrl).pathname}`;
  const paymentPayload = extractPaymentHeader(req.headers);

  if (!paymentPayload) {
    const body = buildPaymentRequiredBody({ amountAtomic, resourceUrl, description, bazaarMeta });
    const encoded = encodeBase64Json(body);
    return sendJson(req, res, 402, body, {
      "PAYMENT-REQUIRED":
        encoded.length <= 8192 ? encoded : buildCompactPaymentHeader({ amountAtomic, resourceUrl, description }),
    });
  }

  const inputError = validateInput ? validateInput() : null;
  if (inputError) {
    return sendJson(req, res, 400, { error: inputError });
  }

  let settled;
  try {
    settled = await verifyAndSettleX402({
      paymentPayload,
      amountAtomic,
      resourceUrl,
      description,
    });
  } catch (err) {
    return sendJson(req, res, 400, { error: err?.message || "Invalid payment payload" });
  }

  if (!settled.ok) {
    const body = {
      ...buildPaymentRequiredBody({ amountAtomic, resourceUrl, description, bazaarMeta }),
      verificationFailedReason: settled.reason,
    };
    const encoded = encodeBase64Json(body);
    return sendJson(req, res, 402, body, {
      "PAYMENT-REQUIRED":
        encoded.length <= 8192 ? encoded : buildCompactPaymentHeader({ amountAtomic, resourceUrl, description }),
    });
  }

  const result = await runner();
  const receiptHeader = encodeBase64Json({
    success: true,
    payer: settled.payer,
    settlement: settled.settlement,
  });
  return sendJson(req, res, 200, { ...result, paymentSettled: true, payer: settled.payer }, {
    "PAYMENT-RESPONSE": receiptHeader,
    "X-PAYMENT-RESPONSE": receiptHeader,
  });
}

function servePublicAsset(req, res, filename, contentType) {
  const filePath = path.join(PUBLIC_DIR, filename);
  if (!fs.existsSync(filePath)) return false;
  const buf = fs.readFileSync(filePath);
  sendRaw(req, res, 200, buf, {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=3600",
  });
  return true;
}

export async function routeRequest(req, res) {
  try {
    if (req.method === "OPTIONS") {
      res.writeHead(204, corsHeaders());
      res.end();
      return;
    }

    const baseUrl = getBaseUrl(req);
    const parsedUrl = new URL(req.url || "/", baseUrl);
    const pathname = parsedUrl.pathname;

    if (pathname === "/" && (req.method === "GET" || req.method === "HEAD")) {
      return sendHtml(req, res, 200, renderHomePage());
    }

    if (pathname === "/icon.svg" && (req.method === "GET" || req.method === "HEAD")) {
      if (servePublicAsset(req, res, "icon.svg", "image/svg+xml")) return;
    }
    if (pathname === "/og.png" && (req.method === "GET" || req.method === "HEAD")) {
      if (servePublicAsset(req, res, "og.png", "image/png")) return;
    }

    if (pathname === "/robots.txt" && (req.method === "GET" || req.method === "HEAD")) {
      return sendRaw(
        req,
        res,
        200,
        `User-agent: *\nAllow: /\nSitemap: ${CANONICAL_URL}/sitemap.xml\n`,
        { "Content-Type": "text/plain; charset=utf-8" }
      );
    }

    if (pathname === "/sitemap.xml" && (req.method === "GET" || req.method === "HEAD")) {
      const urls = [
        `${CANONICAL_URL}/`,
        `${CANONICAL_URL}/report`,
        ...SANDBOXGUARD_GUIDES.map((g) => `${CANONICAL_URL}/guides/${g.slug}`),
      ];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url><loc>${u}</loc></url>`)
        .join("\n")}\n</urlset>\n`;
      return sendRaw(req, res, 200, xml, { "Content-Type": "application/xml; charset=utf-8" });
    }

    if (pathname === "/llms.txt" && (req.method === "GET" || req.method === "HEAD")) {
      return sendRaw(req, res, 200, buildLlmsTxt(baseUrl), { "Content-Type": "text/plain; charset=utf-8" });
    }

    if (
      (pathname === "/.well-known/x402.json" || pathname === "/.well-known/x402") &&
      (req.method === "GET" || req.method === "HEAD")
    ) {
      return sendJson(req, res, 200, buildX402Catalog(baseUrl));
    }

    if (pathname === "/.well-known/mcp.json" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildMcpManifest(baseUrl));
    }

    if (pathname === "/openapi.json" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildOpenApiSpec(baseUrl));
    }

    if (pathname.startsWith("/guides/") && (req.method === "GET" || req.method === "HEAD")) {
      const slug = pathname.replace("/guides/", "").replace(/\/$/, "");
      const guide = SANDBOXGUARD_GUIDES.find((g) => g.slug === slug);
      if (!guide) return sendJson(req, res, 404, { error: "Guide not found" });
      return sendHtml(req, res, 200, renderGuidePage(guide));
    }

    if (pathname === "/badge.svg" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "python_subclass_escape";
      const svg = renderBadgeSvg({ label: `SandboxGuard ${scenario}`, status: "Base x402 · $0.002" });
      return sendRaw(req, res, 200, svg, {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      });
    }

    if (pathname === "/report" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "python_subclass_escape";
      const report =
        scenario === "harden"
          ? getSampleHardenPlan("docker_sock_runner")
          : scenario === "fixtures"
          ? generateSandboxFixtures({ scenario: "all" })
          : getSampleSandboxAudit(scenario);
      return sendHtml(req, res, 200, renderReportPage({ scenario, report }));
    }

    if (pathname === "/api/health" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, {
        ok: true,
        service: SERVICE_ID,
        name: SERVICE_NAME,
        version: SERVICE_VERSION,
        canonicalUrl: CANONICAL_URL,
        payTo: PAY_TO_ADDRESS,
        network: "eip155:8453",
        runtime: "pure-node-zero-dep",
        mcpTools: MCP_TOOLS.length,
        paidEndpoints: [
          { path: "/api/sandbox/audit-code", usd: PRICING.auditCodeUsd },
          { path: "/api/sandbox/audit-config", usd: PRICING.auditConfigUsd },
          { path: "/api/sandbox/harden", usd: PRICING.hardenUsd },
          { path: "/api/sandbox/fixtures", usd: PRICING.fixturesUsd },
        ],
      });
    }

    if (pathname === "/api/sample/code" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "python_subclass_escape";
      return sendJson(req, res, 200, getSampleSandboxAudit(scenario));
    }

    if (pathname === "/api/sample/config" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "docker_sock_runner";
      return sendJson(req, res, 200, getSampleSandboxAudit(scenario));
    }

    if (pathname === "/api/sample/harden" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "docker_sock_runner";
      return sendJson(req, res, 200, getSampleHardenPlan(scenario));
    }

    if (pathname === "/api/sample/fixtures" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, generateSandboxFixtures({ scenario: "all" }));
    }

    if (pathname === "/api/preview" && req.method === "POST") {
      const body = await readJsonBody(req);
      if (body.url) {
        const err = validateSandboxInput(body);
        if (err) return sendJson(req, res, 400, { error: err });
        return sendJson(req, res, 200, await auditLiveSandboxUrl(body.url));
      }
      if (body.repo) {
        const err = validateSandboxInput(body);
        if (err) return sendJson(req, res, 400, { error: err });
        return sendJson(req, res, 200, await auditPublicGithubRepo(body.repo));
      }
      const mode = body.mode || "code";
      if (mode === "harden") {
        if (body.content) {
          const err = validateSandboxInput(body);
          if (err) return sendJson(req, res, 400, { error: err });
          return sendJson(
            req,
            res,
            200,
            hardenSandboxArtifact({ content: body.content, filename: body.filename || "sandbox-runner.json" })
          );
        }
        return sendJson(req, res, 200, getSampleHardenPlan(body.scenario || "docker_sock_runner"));
      }
      if (mode === "fixtures") {
        return sendJson(req, res, 200, generateSandboxFixtures({ scenario: body.scenario || "all" }));
      }
      if (body.content) {
        const err = validateSandboxInput(body);
        if (err) return sendJson(req, res, 400, { error: err });
        return sendJson(
          req,
          res,
          200,
          auditSandboxInput({
            content: body.content,
            filename: body.filename || (mode === "config" ? "sandbox-runner.json" : "snippet.py"),
            kind: mode === "config" ? "config" : "code",
          })
        );
      }
      return sendJson(
        req,
        res,
        200,
        getSampleSandboxAudit(body.scenario || (mode === "config" ? "docker_sock_runner" : "python_subclass_escape"))
      );
    }

    if (pathname === "/api/kit-manifest" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getKitManifest());
    }

    if (pathname === "/api/sample-kit" && (req.method === "GET" || req.method === "HEAD")) {
      const zip = buildSampleZipBuffer();
      return sendRaw(req, res, 200, zip, {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="sandboxguard-sample-kit.zip"',
      });
    }

    if (pathname === "/api/verify-tx" && req.method === "POST") {
      const body = await readJsonBody(req);
      const verified = await verifyOnChainStablecoinOrder({ chain: body.chain, txHash: body.txHash });
      return sendJson(req, res, verified.status, verified);
    }

    if (pathname === "/api/download-kit" && (req.method === "GET" || req.method === "HEAD")) {
      const token = parsedUrl.searchParams.get("token") || "";
      const check = verifyKitToken(token);
      if (!check.valid) return sendJson(req, res, 401, { error: check.reason });
      const zip = buildZipBuffer();
      return sendRaw(req, res, 200, zip, {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="sandboxguard-sandbox-kit-v1.0.zip"',
      });
    }

    if (pathname === "/api/sandbox/audit-code" && (req.method === "GET" || req.method === "POST")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.auditCodeAtomic,
        description: "AI Code-Execution Snippet Sandbox Escape Audit ($0.002 Base USDC)",
        bazaarMeta: {
          name: "SandboxGuard Code Escape Firewall",
          method: req.method,
          bodyParams: {
            content: "().__class__.__base__.__subclasses__()",
            filename: "snippet.py",
          },
          requiredParams: ["content"],
        },
        validateInput: () => validateSandboxInput(body),
        runner: async () => {
          if (body.sample) return getSampleSandboxAudit("python_subclass_escape");
          if (body.repo) return auditPublicGithubRepo(body.repo);
          return auditSandboxInput({
            content: body.content || body.raw,
            filename: body.filename || "snippet.py",
            kind: "code",
          });
        },
      });
    }

    if (pathname === "/api/sandbox/audit-config" && (req.method === "GET" || req.method === "POST")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      const sampleConfig = getSampleSandboxAudit("docker_sock_runner");
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.auditConfigAtomic,
        description: "Docker/E2B/MCP Sandbox Runner Config Audit ($0.002 Base USDC)",
        bazaarMeta: {
          name: "SandboxGuard Runner Config Auditor",
          method: req.method,
          bodyParams: {
            content: '{"privileged":true,"volumes":["/var/run/docker.sock:/var/run/docker.sock"]}',
            filename: "sandbox-runner.json",
          },
          requiredParams: ["content"],
          outputExample: {
            ok: true,
            kind: sampleConfig.kind,
            verdict: sampleConfig.verdict,
            riskScore: sampleConfig.riskScore,
            findingsCount: sampleConfig.findingsCount,
          },
        },
        validateInput: () => validateSandboxInput(body),
        runner: async () => {
          if (body.url) return auditLiveSandboxUrl(body.url);
          if (body.sample) return sampleConfig;
          return auditSandboxInput({
            content: body.content || body.raw,
            filename: body.filename || "sandbox-runner.json",
            kind: "config",
          });
        },
      });
    }

    if (pathname === "/api/sandbox/harden" && (req.method === "GET" || req.method === "POST")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      const sampleHarden = getSampleHardenPlan("docker_sock_runner");
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.hardenAtomic,
        description: "Deterministic Sandbox Runner Auto-Hardening Plan ($0.003 Base USDC)",
        bazaarMeta: {
          name: "SandboxGuard Auto-Hardener",
          method: req.method,
          bodyParams: {
            content: '{"privileged":true,"user":"root"}',
            filename: "sandbox-runner.json",
          },
          requiredParams: ["content"],
          outputExample: {
            ok: true,
            filename: sampleHarden.filename,
            preAudit: { verdict: sampleHarden.preAudit.verdict, riskScore: sampleHarden.preAudit.riskScore },
            postAudit: { verdict: sampleHarden.postAudit.verdict, readinessScore: sampleHarden.postAudit.readinessScore },
          },
        },
        validateInput: () => validateSandboxInput(body),
        runner: async () =>
          body.sample
            ? sampleHarden
            : hardenSandboxArtifact({
                content: body.content || body.raw,
                filename: body.filename || "sandbox-runner.json",
              }),
      });
    }

    if (pathname === "/api/sandbox/fixtures" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "all";
      const sampleFixtures = generateSandboxFixtures({ scenario: "all" });
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.fixturesAtomic,
        description: "Calibrated AI Sandbox Escape Chaos Fixtures ($0.002 Base USDC)",
        bazaarMeta: {
          name: "SandboxGuard Chaos Fixtures",
          method: "GET",
          queryParams: { scenario: "all" },
          outputExample: { ok: true, fixturesCount: sampleFixtures.fixturesCount },
        },
        runner: async () => generateSandboxFixtures({ scenario }),
      });
    }

    if (pathname === "/mcp" && req.method === "POST") {
      const rpc = await readJsonBody(req);
      const reply = await handleMcpRequest(rpc, { baseUrl, headers: req.headers });
      if (reply === null) {
        return sendRaw(req, res, 202, "", {});
      }
      return sendJson(req, res, 200, reply);
    }

    if (pathname === "/mcp" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, {
        ok: true,
        protocol: "mcp-streamable-http",
        service: SERVICE_ID,
        tools: MCP_TOOLS.map((t) => t.name),
      });
    }

    return sendJson(req, res, 404, { error: "Not found", path: pathname });
  } catch (err) {
    return sendJson(req, res, 500, { error: err?.message || "Internal server error" });
  }
}
