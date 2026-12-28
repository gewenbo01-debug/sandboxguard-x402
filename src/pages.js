import {
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SAMPLE_SCENARIOS,
  SANDBOXGUARD_GUIDES,
  SERVICE_NAME,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#0b132b" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #0b132b; --card: #131f3f; --bd: #253b6e; --ink: #f8fafc; --muted: #cbd5e1; --accent: #38bdf8; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #162e59 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #38bdf8; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p, li { color: var(--muted); }
    p { margin: 0 0 12px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 0.9rem; }
    th, td { border: 1px solid var(--bd); padding: 10px 12px; text-align: left; }
    th { background: #0a142e; color: #fff; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #304c89; background: #070e20; color: #fff; font-size: 0.92rem; }
    textarea { min-height: 120px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #041322; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #304c89; color: #dbeafe; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #38bdf8; color: #7dd3fc; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #070e20; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">🛡️ ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/${esc(SANDBOXGUARD_GUIDES[0].slug)}">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        <strong>${esc(SERVICE_NAME)}</strong> · AI Code-Execution &amp; Agent Sandbox Escape Firewall ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">psyverse.fun/payment</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="SandboxGuard x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage() {
  const kit = getKitManifest();
  const sampleOpts = SAMPLE_SCENARIOS.map(
    (s) => `<option value="${esc(s.mode)}:${esc(s.scenario)}">${esc(s.label)}</option>`
  ).join("");
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
    .join("");

  const websiteJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SERVICE_NAME,
    description:
      "Deterministic AI Code-Execution & Agent Sandbox Escape Firewall catching Node vm2 breakouts, Python __subclasses__ RCE, docker.sock mounts & 169.254.169.254 SSRF via x402 ($0.002) & MCP.",
    url: `${CANONICAL_URL}/`,
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
  });

  const bodyHtml = `
    <section class="card">
      <div class="pill">Zero API Keys</div>
      <div class="pill">x402 Base USDC ($0.002)</div>
      <div class="pill">&lt;5ms Sandbox Escape Firewall</div>
      <h1>One escaped Python __subclasses__() or vm2 sandbox costs $50,000+ in leaked host keys</h1>
      <p>
        Across 30 days and 180 code-exec sandboxes, linters passed <code>vm2</code> prototype chains, <code>/var/run/docker.sock</code> mounts, and <code>169.254.169.254</code> SSRF silently, however, runtime RASP suites charge $300+/mo, so we built <strong>SandboxGuard</strong> from <strong>$0.002 Base USDC</strong>.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;">
        <a href="#tester" class="btn">Run Live Sandbox Audit</a>
        <a href="#kit" class="btn btn-ghost">Self-Host $19 Kit (${kit.filesCount} Files)</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai&amp;src=sandboxguard-x402#arsenal" class="btn btn-ghost" target="_blank" rel="noopener">Get All 96 Kits ($59)</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/sandbox/audit-code</h2>
        <p>Block Node <code>vm2</code> prototype escapes, Python <code>__subclasses__()</code>/<code>ctypes</code> RCE, <code>/proc/self/environ</code> reads, and fork bombs before execution.</p>
        <p class="mono"><a href="/api/sample/code">Free Sample JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/sandbox/audit-config</h2>
        <p>Audit Docker, E2B, Modal &amp; MCP runner configs for <code>docker.sock</code>, <code>privileged: true</code>, host mounts, and missing <code>pids_limit</code>/<code>network: none</code>.</p>
        <p class="mono"><a href="/api/sample/config">Free Config JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">$0.003 Base USDC</div>
        <h2>POST /api/sandbox/harden</h2>
        <p>Auto-scrub escape vectors or emit a non-root <code>65534:65534</code>, <code>read_only: true</code>, <code>cap_drop: ALL</code>, <code>network: none</code> runner policy in &lt;5ms.</p>
        <p class="mono"><a href="/api/sample/harden">Free Harden JSON →</a></p>
      </div>
    </section>

    <section class="card" id="tester">
      <h2>Interactive AI Sandbox Escape Firewall (Free Preview)</h2>
      <p>Select a calibrated escape fixture, enter a public HTTPS config URL or GitHub <code>owner/repo</code>, or paste untrusted Python/JS code or runner JSON/YAML below.</p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="modeSelect">Preset Sandbox Escape Scenario</label>
          <select id="modeSelect">${sampleOpts}</select>
        </div>
        <div>
          <label for="targetInput">Optional Public HTTPS Config URL or GitHub owner/repo</label>
          <input id="targetInput" placeholder="e.g. gewenbo01-debug/sandboxguard-x402 or https://example.com/sandbox.json" />
        </div>
      </div>
      <div style="margin-bottom:12px;">
        <label for="cfgInput">Optional Untrusted Python/JS Snippet or Sandbox Config</label>
        <textarea id="cfgInput" placeholder="Paste untrusted LLM Python/JS code, Dockerfile, or sandbox-runner.json here..."></textarea>
      </div>
      <button id="runPreviewBtn">Run Sandbox Audit</button>
      <a href="/api/sample-kit" class="btn btn-ghost" style="margin-left:8px;">Download 2-File Free Kit</a>
      <pre id="previewOut" style="margin-top:14px;">Click "Run Sandbox Audit" to inspect Node vm2 escapes, Python __subclasses__ RCE, docker.sock &amp; metadata SSRF in under 5ms...</pre>
    </section>

    <section class="card" id="kit">
      <div class="pill">$19 One-Time · MIT License</div>
      <div class="pill">${kit.filesCount} Zero-Dep Files</div>
      <h2>Self-Host the SandboxGuard Firewall, Pre-Exec Gate &amp; Hardened Runner</h2>
      <p>
        Verify a <code>&gt;= $19 USDC/USDT</code> transfer to <code class="mono">${esc(PAY_TO_ADDRESS)}</code> (<code>gewenbo.eth</code>) on Base, Arbitrum, Polygon, Ethereum, or Optimism to unlock the full ${kit.filesCount}-file ZIP immediately — or pay via <a href="${esc(PAYPAL_URL)}" target="_blank" rel="noopener">PayPal ($19)</a> / <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">WeChat &amp; Alipay</a>.
      </p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="chain">Settlement Chain</label>
          <select id="chain">${chainOptions}</select>
        </div>
        <div>
          <label for="txHash">Transaction Hash (0x...)</label>
          <input id="txHash" placeholder="0x..." />
        </div>
      </div>
      <button id="verifyBtn">Verify On-Chain &amp; Download ZIP</button>
      <pre id="kitOut" style="margin-top:14px;">Included files: ${esc(kit.files.map((f) => f.name).join(", "))}</pre>
    </section>

    <section class="card">
      <h2>AI Code-Execution &amp; Sandbox Escape Guides</h2>
      <ul>
        ${SANDBOXGUARD_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")}
      </ul>
      <p style="margin-top:12px;">
        Shareable Report: <a href="/report?scenario=python_subclass_escape">/report?scenario=python_subclass_escape</a> ·
        README Badge: <a href="/badge.svg?scenario=python_subclass_escape">/badge.svg</a> ·
        CLI: <code class="mono">npx -y github:gewenbo01-debug/sandboxguard-x402 --audit-code --sample</code>
      </p>
    </section>
    <script type="application/ld+json">${websiteJsonLd}</script>
    <script>
      document.getElementById("runPreviewBtn").onclick = async () => {
        const out = document.getElementById("previewOut");
        out.textContent = "Running deterministic AI sandbox escape firewall...";
        const [mode, scenario] = document.getElementById("modeSelect").value.split(":");
        const target = document.getElementById("targetInput").value.trim();
        const text = document.getElementById("cfgInput").value.trim();
        let payload = { mode, scenario };
        if (target) {
          payload = target.startsWith("https://") ? { url: target } : { repo: target };
        } else if (text) {
          payload = { mode: mode === "harden" ? "harden" : mode === "config" ? "config" : "code", content: text };
        }
        try {
          const res = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          out.textContent = JSON.stringify(await res.json(), null, 2);
        } catch (e) {
          out.textContent = "Error: " + e.message;
        }
      };
      document.getElementById("verifyBtn").onclick = async () => {
        const kitOut = document.getElementById("kitOut");
        kitOut.textContent = "Verifying ERC-20 USDC/USDT transfer on-chain...";
        const chain = document.getElementById("chain").value;
        const txHash = document.getElementById("txHash").value.trim();
        try {
          const res = await fetch("/api/verify-tx", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chain, txHash }),
          });
          const data = await res.json();
          kitOut.textContent = JSON.stringify(data, null, 2);
          if (data.ok && data.downloadUrl) window.location.href = data.downloadUrl;
        } catch (e) {
          kitOut.textContent = "Error: " + e.message;
        }
      };
    </script>
  `;

  return layoutHtml({
    title: `Stop Escaped Python & vm2 Sandboxes Worth $50,000+ | ${SERVICE_NAME}`,
    description:
      "Linters passed vm2 prototype chains, docker.sock mounts, and 169.254.169.254 SSRF across 180 sandboxes, so we built SandboxGuard ($0.002 x402 & MCP).",
    canonicalUrl: `${CANONICAL_URL}/`,
    bodyHtml,
  });
}

export function renderReportPage({ scenario = "python_subclass_escape", report = null }) {
  const canonical = `${CANONICAL_URL}/report?scenario=${encodeURIComponent(scenario)}`;
  const badgeUrl = `${CANONICAL_URL}/badge.svg?scenario=${encodeURIComponent(scenario)}`;
  const bodyHtml = `
    <section class="card">
      <div class="pill">Shareable AI Sandbox Security Report</div>
      <h1>SandboxGuard Audit Report: <span class="mono">${esc(scenario)}</span></h1>
      <p>Deterministic Node vm2, Python exec(), Docker &amp; E2B sandbox audit with zero payload retention. Embed this verification badge in your repository:</p>
      <p><img src="${esc(badgeUrl)}" alt="SandboxGuard status badge" /></p>
      <pre>${esc(`[![SandboxGuard Audited](${badgeUrl})](${canonical})`)}</pre>
      <pre>${esc(JSON.stringify(report, null, 2))}</pre>
      <p><a href="/" class="btn">Run Interactive Sandbox Firewall</a></p>
    </section>
  `;
  return layoutHtml({
    title: `SandboxGuard ${scenario} Audit Report — ${SERVICE_NAME}`,
    description: `Deterministic code-execution sandbox escape security audit report for ${scenario}.`,
    canonicalUrl: canonical,
    bodyHtml,
  });
}

export function renderBadgeSvg({ label = "SandboxGuard", status = "Base x402 · $0.002" }) {
  const left = esc(label);
  const right = esc(status);
  const lw = Math.max(96, left.length * 7.2 + 20);
  const rw = Math.max(108, right.length * 7.2 + 20);
  const w = Math.round(lw + rw);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="24" role="img" aria-label="${left}: ${right}">
  <rect width="${Math.round(lw)}" height="24" rx="4" fill="#131f3f"/>
  <rect x="${Math.round(lw)}" width="${Math.round(rw)}" height="24" rx="4" fill="#38bdf8"/>
  <rect x="${Math.round(lw)}" width="6" height="24" fill="#38bdf8"/>
  <g font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="700">
    <text x="${Math.round(lw / 2)}" y="16" fill="#e2e8f0" text-anchor="middle">${left}</text>
    <text x="${Math.round(lw + rw / 2)}" y="16" fill="#041322" text-anchor="middle">${right}</text>
  </g>
</svg>`;
}

export function renderGuidePage(guide) {
  const canonical = `${CANONICAL_URL}/guides/${guide.slug}`;
  const fullFaqs = [
    ...guide.faqs,
    {
      q: "How much does SandboxGuard x402 cost per API call vs self-hosting?",
      a: "Interactive web previews, sample JSONs, and local CLI scans (--audit-code --sample, --scan-dir) are free. Pay-per-call x402 endpoints cost $0.002-$0.003 Base USDC, or unlock the full 6-file MIT kit for a $19 one-time transfer.",
    },
    {
      q: "Does SandboxGuard retain my untrusted code snippets or sandbox configs?",
      a: "No. Audits execute in stateless deterministic memory in under 5ms with zero payload persistence and zero third-party LLM API calls.",
    },
    {
      q: "How do Claude Code, Cursor, or OpenClaw connect to SandboxGuard?",
      a: "Point remote MCP clients to https://sandboxguard.psyverse.fun/mcp (Streamable HTTP) or run npx -y github:gewenbo01-debug/sandboxguard-x402 --stdio locally.",
    },
  ];
  const takeaways = guide.takeaways || guide.pitfalls.slice(0, 3);
  const faqJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: fullFaqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });
  const appJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: guide.title,
    applicationCategory: "SecurityApplication",
    operatingSystem: "Cross-platform",
    url: canonical,
    offers: {
      "@type": "Offer",
      price: "0.002",
      priceCurrency: "USD",
    },
  });

  const bodyHtml = `
    <article class="card">
      <div class="pill">AI Sandbox Security Guide</div>
      <h1>${esc(guide.title)}</h1>
      <p>${esc(guide.summary)}</p>

      <h2>Common Code-Execution Sandbox Blind Spots</h2>
      <ul>
        ${guide.pitfalls.map((p) => `<li>${esc(p)}</li>`).join("")}
      </ul>

      <h2>SandboxGuard x402 vs ${esc(guide.competitor)}</h2>
      <table>
        <thead>
          <tr><th>Metric</th><th>${esc(SERVICE_NAME)}</th><th>${esc(guide.competitor)}</th></tr>
        </thead>
        <tbody>
          ${guide.rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}
        </tbody>
      </table>
      <p><strong>Honest trade-off:</strong> ${esc(guide.competitorRule)}</p>

      <h2>Key Takeaways</h2>
      <ul>
        ${takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}
      </ul>

      <h2>Interactive Sandbox Escape Probe</h2>
      <form id="guideForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:12px;">
        <div>
          <label for="gMode">Audit Mode</label>
          <select id="gMode">
            <option value="code">Code Escape Audit (Python/vm2)</option>
            <option value="config">Docker/E2B Runner Config Audit</option>
            <option value="harden">Auto-Harden Plan</option>
            <option value="fixtures">4 Incident Fixtures</option>
          </select>
        </div>
        <div>
          <label for="gScenario">Scenario</label>
          <input id="gScenario" value="python_subclass_escape" />
        </div>
        <div style="display:flex;align-items:end;">
          <button type="submit">Run Sandbox Check</button>
        </div>
      </form>
      <pre id="gOut">Submit the form above to inspect Node vm2 escapes, Python __subclasses__ RCE &amp; docker.sock hardening in under 5ms...</pre>

      <h2>Frequently Asked Questions</h2>
      ${fullFaqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}
      <div style="margin-top:18px;display:flex;gap:12px;flex-wrap:wrap;">
        <a href="/#tester" class="btn">Open Full SandboxGuard Scanner</a>
        <a href="/#kit" class="btn btn-ghost">Get $19 Self-Hosted Kit</a>
      </div>
    </article>
    <script type="application/ld+json">${appJsonLd}</script>
    <script type="application/ld+json">${faqJsonLd}</script>
    <script>
      document.getElementById("guideForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const out = document.getElementById("gOut");
        const mode = document.getElementById("gMode").value;
        const scenario = document.getElementById("gScenario").value.trim() || "python_subclass_escape";
        out.textContent = "Running deterministic AI sandbox security check...";
        try {
          const res = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode, scenario }),
          });
          out.textContent = JSON.stringify(await res.json(), null, 2);
        } catch (err) {
          out.textContent = "Error: " + err.message;
        }
      });
    </script>
  `;

  return layoutHtml({
    title: `${guide.title} | ${SERVICE_NAME}`,
    description: guide.description,
    canonicalUrl: canonical,
    bodyHtml,
  });
}
