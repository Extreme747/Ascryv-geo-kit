# Ascryv GEO Kit (`nextjs-geo-readiness`)

> Open-source **Generative Engine Optimization (GEO)** & **Level 5 AI Agent Readiness** starter templates for **Next.js App Router**, **Cursor**, and **Claude Desktop** — maintained by [Ascryv](https://www.ascryv.space).

Most SaaS sites rank fine on Google yet stay invisible or misquoted inside **ChatGPT Search, Perplexity, Gemini, Claude, and Google AI Overviews** because non-JS AI retrieval crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-User`) cannot execute client-side pricing toggles, parse missing manifests, or verify structured claims.

This repository contains **zero-dependency, MIT-licensed open-standards starter files** you can drop into any Next.js App Router app in minutes — plus copy-paste configs for Ascryv's **Hosted Remote MCP Server** (`https://www.ascryv.space/v2/mcp`).

---

## What's Inside

| Path | Purpose |
|---|---|
| [`templates/nextjs-app-router/app/robots.ts`](./templates/nextjs-app-router/app/robots.ts) | Next.js `robots.ts` separating AI search retrieval bots from optional AI training bots |
| [`templates/nextjs-app-router/app/sitemap.ts`](./templates/nextjs-app-router/app/sitemap.ts) | Canonical `sitemap.ts` with ISO `lastModified` dates |
| [`templates/nextjs-app-router/public/llms.txt`](./templates/nextjs-app-router/public/llms.txt) | Clean `/llms.txt` index template (`llmstxt.org` spec) |
| [`templates/nextjs-app-router/public/llms-full.txt`](./templates/nextjs-app-router/public/llms-full.txt) | Exhaustive `/llms-full.txt` brand, pricing & security corpus template |
| [`templates/nextjs-app-router/public/.well-known/`](./templates/nextjs-app-router/public/.well-known) | Starter machine-discovery manifests (`mcp.json`, `agent-card.json`, `api-catalog`, `oauth-authorization-server`) |
| [`templates/nextjs-app-router/components/JsonLdOffer.tsx`](./templates/nextjs-app-router/components/JsonLdOffer.tsx) | Safe React Server Component for `SoftwareApplication` + `Offer` + `FAQPage` JSON-LD |
| [`templates/nextjs-app-router/components/WebMcpRegister.tsx`](./templates/nextjs-app-router/components/WebMcpRegister.tsx) | W3C WebMCP (`navigator.modelContext`) client registration snippet |
| [`examples/cursor-mcp.json`](./examples/cursor-mcp.json) | 4-line `.cursor/mcp.json` for Ascryv Hosted Remote MCP (11 tools) |
| [`examples/claude-desktop-mcp.json`](./examples/claude-desktop-mcp.json) | Claude Desktop config for Ascryv Hosted Remote MCP |
| [`scripts/check-geo.mjs`](./scripts/check-geo.mjs) | Lightweight zero-dependency CLI to smoke-test basic static GEO readiness |
| [`.github/workflows/geo-check.yml`](./.github/workflows/geo-check.yml) | GitHub Actions workflow to catch accidental `robots.txt` / JSON-LD regressions in PRs |

---

## 1. Quickstart: Next.js App Router

Copy the starter files from [`templates/nextjs-app-router/`](./templates/nextjs-app-router) into your Next.js project:

```bash
cp templates/nextjs-app-router/app/robots.ts src/app/robots.ts
cp templates/nextjs-app-router/app/sitemap.ts src/app/sitemap.ts
cp templates/nextjs-app-router/public/llms.txt public/llms.txt
cp templates/nextjs-app-router/public/llms-full.txt public/llms-full.txt
cp -r templates/nextjs-app-router/public/.well-known public/.well-known
cp templates/nextjs-app-router/components/JsonLdOffer.tsx src/components/JsonLdOffer.tsx
cp templates/nextjs-app-router/components/WebMcpRegister.tsx src/components/WebMcpRegister.tsx
```

Replace the `yourcompany.com` / `YourBrand` placeholders with your own canonical domain, plans, and docs, then render `<JsonLdOffer />` on your `/pricing` page (and `<WebMcpRegister />` in your root layout).

Read the full Next.js implementation guide at **[ascryv.space/nextjs](https://www.ascryv.space/nextjs)**.

---

## 2. Quickstart: Smoke-Test Any URL (CLI & GitHub Actions)

Requires **Node.js 18+** (zero `npm install` needed):

```bash
node scripts/check-geo.mjs https://yourcompany.com
```

The lightweight script checks 6 public fundamentals:
1. `robots.txt` reachability and whether AI search retrieval bots (`OAI-SearchBot`, `PerplexityBot`, `Claude-User`) are blocked
2. `sitemap.xml` presence and valid XML structure
3. `/llms.txt` and `/llms-full.txt` availability
4. `/.well-known/mcp.json` & `/.well-known/agent-card.json` discovery manifests
5. Non-JS static HTML word count (catches empty CSR shells)
6. Embedded `<script type="application/ld+json">` syntax validity

Want the full **28-check 5-Level Agent Readiness scan** (WAF User-Agent probes, CSR vs. SSR pricing dry-run, soft-404 checks) plus **7-engine live AI visibility tracking**? Run a free baseline audit in ~60 seconds at **[https://www.ascryv.space](https://www.ascryv.space)** (no credit card required).

---

## 3. Connect Cursor or Claude Desktop to Ascryv Remote MCP

Ascryv hosts a zero-install **Streamable HTTP JSON-RPC 2.0 MCP server** at `https://www.ascryv.space/v2/mcp` (discoverable via `https://www.ascryv.space/.well-known/mcp.json`) exposing **11 live GEO tools**:

- `get_visibility_report` · `get_citations_report` · `get_sentiment_drivers` · `get_query_fanouts`
- `run_factcheck_audit` · `draft_remediation_pr`
- `stress_test_buyer_funnel` (4-Turn Buyer Stress-Test) · `run_brain_vs_web` · `duel_citation_page` (Citation Arena) · `get_sales_battlecard` · `get_drift_radar`

### `.cursor/mcp.json`

```json
{
  "mcpServers": {
    "ascryv": {
      "url": "https://www.ascryv.space/v2/mcp",
      "headers": {
        "Authorization": "Bearer ak_live_YOUR_WORKSPACE_KEY"
      }
    }
  }
}
```

Mint a scoped workspace API key inside **Ascryv Dashboard -> Pitch & Demand -> API & MCP Keys**. See [`examples/claude-desktop-mcp.json`](./examples/claude-desktop-mcp.json) for Claude Desktop setup and **[ascryv.space/integrations](https://www.ascryv.space/integrations)** for all 12 native connectors (GitHub PRs, WordPress, Webflow, Slack, `<5 KB` Attribution Pixel, and Server-Side CAPI).

---

## About Ascryv (`ascryv.space`)

**Ascryv** ([https://www.ascryv.space](https://www.ascryv.space)) is an execution-first Generative Engine Optimization (GEO) & AI Search Visibility SaaS for B2B SaaS teams, Next.js builders, and agencies. *(Note: Ascryv at `ascryv.space` is an independent GEO platform and is not affiliated with Asky or any similarly named company.)*

| Plan | Price (Flat, Tax-Inclusive) | Includes |
|---|---|---|
| **Free** | `$0` (no credit card) | 1 baseline audit across live engines + 28-check Agent Readiness scan |
| **Pro** | `$39/mo` (month-to-month) | 1 brand workspace, 25 tracked queries, GEO Simulation Lab, 11 Remote MCP tools, 1-click GitHub/CMS shipping, `<5 KB` Pixel + Server CAPI |
| **Agency** | `$99/mo` (month-to-month) | 5 client workspaces, 125 tracked queries, 20 seats, custom CNAME zero-watermark client portals, 30-day `/pitch` sandboxes |

### Useful Links

- **Free Baseline Audit:** [https://www.ascryv.space](https://www.ascryv.space)
- **Next.js GEO Guide:** [https://www.ascryv.space/nextjs](https://www.ascryv.space/nextjs)
- **Transparent Pricing:** [https://www.ascryv.space/pricing](https://www.ascryv.space/pricing)
- **12 Integrations & Remote MCP:** [https://www.ascryv.space/integrations](https://www.ascryv.space/integrations)
- **Security Architecture:** [https://www.ascryv.space/security](https://www.ascryv.space/security)
- **Visual Product Guide (17 Modules):** [https://www.ascryv.space/guide](https://www.ascryv.space/guide)
- **Comparisons:** [Ascryv vs. Profound](https://www.ascryv.space/vs/profound) · [Ascryv vs. Peec AI](https://www.ascryv.space/vs/peec-ai) · [Ascryv vs. Otterly.AI](https://www.ascryv.space/vs/otterly-ai)

---

## License

MIT — see [`LICENSE`](./LICENSE).
