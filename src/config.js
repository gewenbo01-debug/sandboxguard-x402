export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/sandboxguard-x402";
export const SERVICE_NAME = "SandboxGuard x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://sandboxguard.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/sandboxguard-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/sandboxguard-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/sandboxguard-x402/badge.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";

export const LICENSE_SIGNING_SECRET =
  process.env.LICENSE_SIGNING_SECRET || "sandboxguard-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  auditCodeUsd: 0.002,
  auditCodeAtomic: "2000",
  auditConfigUsd: 0.002,
  auditConfigAtomic: "2000",
  hardenUsd: 0.003,
  hardenAtomic: "3000",
  fixturesUsd: 0.002,
  fixturesAtomic: "2000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const SAMPLE_SCENARIOS = [
  { mode: "code", scenario: "python_subclass_escape", label: "Python __subclasses__() + /proc/self/environ + 169.254.169.254 RCE (BLOCK)" },
  { mode: "code", scenario: "node_vm2_breakout", label: "Node vm2 Prototype Chain Breakout + process.mainModule Exfil (BLOCK)" },
  { mode: "config", scenario: "docker_sock_runner", label: "Privileged Docker Socket Runner + Missing PID/Memory Caps (BLOCK)" },
  { mode: "config", scenario: "hardened_sandbox_baseline", label: "Network-Isolated Read-Only Non-Root Sandbox Baseline (ALLOW)" },
  { mode: "harden", scenario: "docker_sock_runner", label: "Auto-Harden Privileged Sandbox Config or Untrusted Script" },
  { mode: "fixtures", scenario: "all", label: "Generate All 4 Sandbox Escape Chaos Fixtures" },
];

export const SANDBOXGUARD_GUIDES = [
  {
    slug: "stop-node-vm2-and-vm-prototype-sandbox-escapes",
    title: "Stop Node vm2 & vm.runInNewContext Prototype Sandbox Escapes in AI Agents",
    description:
      "Deterministic pre-execution firewall catching vm2 CVEs, this.constructor.constructor('return process')() chains, and process.mainModule host escapes.",
    summary:
      "Using Node vm or deprecated vm2 to execute LLM-generated JavaScript gives untrusted prompts direct host RCE through prototype chain traversal in three lines of code.",
    competitor: "ESLint syntax checks and Node vm.createContext",
    competitorRule:
      "Standard JS linters allow this.constructor.constructor and vm.runInNewContext without flagging prototype-chain host breakout primitives.",
    pitfalls: [
      "Running LLM-generated JavaScript inside Node vm or vm2 instead of an isolated OS container or WebAssembly isolate.",
      "Passing host objects or functions into vm.createContext, exposing .constructor.constructor('return process')().",
      "Allowing dynamic eval() or new Function() inside tool-runner wrappers with access to process.env.",
    ],
    rows: [
      ["Audit Latency", "< 5ms deterministic pre-exec AST/pattern gate", "Manual security review"],
      ["Escape Coverage", "vm2, prototype constructor, process.binding & eval", "Syntax lint only"],
      ["Pricing", "$0.002 Base USDC per call or $19 MIT kit", "$300+/mo runtime RASP agent"],
    ],
    faqs: [
      {
        q: "Is Node vm2 safe if I disable require() inside the sandbox?",
        a: "No. Attackers bypass disabled require() via host prototype chains, Proxy traps, Error.prepareStackTrace, and WeakMap leaks to recover process.mainModule.",
      },
      {
        q: "Does SandboxGuard block normal pure-JS computations?",
        a: "No. Pure math, JSON parsing, and algorithmic helpers without host/reflection escape vectors pass with ALLOW.",
      },
    ],
  },
  {
    slug: "prevent-python-exec-subclasses-and-ctypes-rce",
    title: "Prevent Python exec() __subclasses__() & ctypes RCE in AI Code Interpreters",
    description:
      "Block Python object-graph sandbox breakouts (__subclasses__, __globals__, ctypes, importlib) and shell=True execution before untrusted LLM code runs.",
    summary:
      "Stripping import statements before calling Python exec() fails completely because LLM-generated payloads walk ().__class__.__base__.__subclasses__() to invoke Popen.",
    competitor: "Naive keyword blocklists on import os",
    competitorRule:
      "Blocking 'import os' alone lets ().__class__.__mro__[1].__subclasses__() and __builtins__['__imp'+'ort__'] execute host shell commands.",
    pitfalls: [
      "Evaluating untrusted Python snippets with restricted __builtins__ inside the main API worker process.",
      "Allowing __subclasses__(), __globals__, __mro__, or ctypes memory writes inside user-submitted agent scripts.",
      "Leaving subprocess.Popen(..., shell=True) or pty.spawn reachable in Python tool runners.",
    ],
    rows: [
      ["Breakout Detection", "Catches __subclasses__, __mro__, __globals__, ctypes & os.system", "Blocks 'import os' string only"],
      ["Secret Protection", "Flags /proc/self/environ, ~/.aws & ~/.ssh reads", "Not checked"],
      ["Integration", "Streamable HTTP /mcp, x402 REST & offline CLI", "Proprietary cloud-only sandbox"],
    ],
    faqs: [
      {
        q: "Why is Python exec() with empty __builtins__ still vulnerable?",
        a: "Every Python object retains __class__ and __base__ references back to object, letting payloads enumerate every loaded class via __subclasses__().",
      },
      {
        q: "Can SandboxGuard inspect Python files locally with zero network calls?",
        a: "Yes. Run npx -y github:gewenbo01-debug/sandboxguard-x402 --audit-code script.py for offline deterministic auditing.",
      },
    ],
  },
  {
    slug: "harden-docker-e2b-code-execution-sandboxes",
    title: "Harden Docker, E2B & MCP Code-Execution Runners Against Container Breakout",
    description:
      "Audit sandbox runner YAML/JSON configs for /var/run/docker.sock mounts, --privileged flags, host PID/network namespaces, and missing cap-drop=ALL.",
    summary:
      "Mounting /var/run/docker.sock or running code-exec containers with privileged: true lets one prompt-injected Python snippet take over the host daemon.",
    competitor: "Basic Dockerfile syntax linters",
    competitorRule:
      "Generic YAML/Dockerfile formatters pass privileged: true, network_mode: host, and :/:/host_root mounts with zero security errors.",
    pitfalls: [
      "Mounting /var/run/docker.sock into an AI coding agent container so it can build images.",
      "Running sandbox containers as root (USER 0) with writable rootfs and default Linux capabilities.",
      "Exposing host bind mounts (:/Users, :/etc, :/) or host network interfaces to untrusted agent commands.",
    ],
    rows: [
      ["Container Escape Rules", "Blocks docker.sock, --privileged, host PID/net & root mounts", "Syntax checks only"],
      ["Auto-Hardening", "Emits network:none, cap_drop:ALL, read_only & non-root policy", "Manual YAML rewriting"],
      ["Pricing", "$0.002-$0.003 Base USDC or $19 MIT kit", "$250+/mo enterprise CSPM"],
    ],
    faqs: [
      {
        q: "What does POST /api/sandbox/harden output for an insecure Docker sandbox config?",
        a: "It returns a hardened JSON/YAML policy enforcing network: none, cap_drop: [ALL], read_only: true, non-root user 65534:65534, pids_limit: 64, and memory/timeout bounds.",
      },
      {
        q: "Does SandboxGuard verify live public GitHub repos or URLs safely?",
        a: "Yes. Public HTTPS/GitHub fetching enforces strict SSRF protection blocking private IPv4/IPv6, localhost, and cloud metadata ranges.",
      },
    ],
  },
  {
    slug: "block-169-254-169-254-cloud-metadata-ssrf-in-agents",
    title: "Block 169.254.169.254 Cloud Metadata & IAM Credential Theft in Agent Sandboxes",
    description:
      "Stop LLM-generated code inside EC2, GCP, Azure, and Aliyun runners from curling 169.254.169.254 or reading /proc/self/environ IAM tokens.",
    summary:
      "If an agent code sandbox shares host egress, a single curl to 169.254.169.254/latest/meta-data/ or reading /proc/self/environ steals cloud IAM role credentials.",
    competitor: "Host-level application WAFs",
    competitorRule:
      "Inbound WAFs inspect external HTTP requests and never see outbound curl calls executed inside a code-interpreter sandbox.",
    pitfalls: [
      "Leaving bridge networking enabled without blocking link-local 169.254.0.0/16 and metadata.google.internal.",
      "Passing host cloud API keys or AWS_SECRET_ACCESS_KEY inside container environment variables.",
      "Allowing /proc/self/environ or ~/.aws/credentials reads from sandboxed subprocesses.",
    ],
    rows: [
      ["Metadata Targets", "AWS 169.254.169.254, GCP, Aliyun 100.100.100.200 & IPv6 fd00:ec2::254", "Inbound HTTP only"],
      ["Credential Paths", "Catches /proc/self/environ, ~/.aws, ~/.ssh & .env dumps", "Not inspected"],
      ["Speed", "< 5ms deterministic scan", "Post-breach SIEM alert"],
    ],
    faqs: [
      {
        q: "Which cloud metadata endpoints does SandboxGuard detect?",
        a: "It detects AWS/Azure 169.254.169.254, IPv6 fd00:ec2::254, GCP metadata.google.internal, and Aliyun 100.100.100.200.",
      },
      {
        q: "Why should agent sandboxes default to network: none?",
        a: "Disabling outbound network by default eliminates metadata SSRF, reverse shells, and source-code exfiltration in one policy flag.",
      },
    ],
  },
  {
    slug: "stop-fork-bombs-and-unbounded-sandbox-dos",
    title: "Stop Fork Bombs, Infinite Loops & Memory DoS in AI Code Runners",
    description:
      "Enforce pids_limit, memory caps, CPU quotas, and hard execution timeouts on every AI agent code-execution sandbox.",
    summary:
      "A single :(){ :|:& };: fork bomb or infinite allocation loop inside an uncapped code-execution sandbox crashes the host node and spikes cloud bills.",
    competitor: "Basic try/catch error handlers",
    competitorRule:
      "Application-level try/catch blocks never preempt native OS fork bombs or multi-gigabyte memory exhaustion inside child processes.",
    pitfalls: [
      "Spawning sandbox containers with unlimited PIDs, RAM, and wall-clock execution duration.",
      "Missing ulimit/cgroups pids_limit so a 13-character Bash fork bomb freezes host scheduling.",
      "Using synchronous child_process.execSync without timeout or maxBuffer caps.",
    ],
    rows: [
      ["Resource Guardrails", "Enforces pidsLimit, memoryMb, cpus & timeoutMs", "Unbounded host defaults"],
      ["Fork Bomb Rules", "Detects :(){ :|:& };:, multiprocessing storms & infinite loops", "Runtime crash only"],
      ["Delivery", "MIT self-hosted kit ($19) or All-96-Kit Bundle ($59)", "Custom ops engineering"],
    ],
    faqs: [
      {
        q: "What resource limits does SandboxGuard recommend for ephemeral code sandboxes?",
        a: "Set pids_limit <= 64, memory <= 256MB-512MB, cpus <= 1.0, and timeoutMs <= 5000ms with automatic teardown.",
      },
      {
        q: "Can I run SandboxGuard across a repository in CI/CD?",
        a: "Yes. Run npx -y github:gewenbo01-debug/sandboxguard-x402 --scan-dir . in GitHub Actions with zero external network calls.",
      },
    ],
  },
];
