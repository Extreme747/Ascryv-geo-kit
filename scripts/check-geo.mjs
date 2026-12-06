#!/usr/bin/env node

/**
 * Lightweight zero-dependency GEO & AI Readiness smoke checker.
 * Checks 6 public web-standard fundamentals on any live HTTPS URL.
 *
 * Usage:
 *   node scripts/check-geo.mjs https://yourcompany.com
 */

const rawTarget = process.argv[2];

if (!rawTarget || rawTarget === "--help" || rawTarget === "-h") {
  console.log("Usage: node scripts/check-geo.mjs <https://yourcompany.com>");
  process.exit(rawTarget ? 0 : 1);
}

let baseUrl;
try {
  const normalized = /^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`;
  baseUrl = new URL(normalized);
  if (!["http:", "https:"].includes(baseUrl.protocol)) {
    throw new Error("Only http:// and https:// URLs are supported.");
  }
} catch (err) {
  console.error(`Invalid URL "${rawTarget}": ${err.message}`);
  process.exit(1);
}

const origin = baseUrl.origin;

async function fetchText(url, timeoutMs = 10_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: {
        "user-agent": "AscryvGeoKitChecker/1.0 (+https://github.com/Extreme747/Ascryv-geo-kit)",
        accept: "text/html,application/json,text/plain,application/xml,*/*",
      },
      signal: controller.signal,
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, contentType: res.headers.get("content-type") || "", text };
  } catch (err) {
    return { ok: false, status: 0, contentType: "", text: "", error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

function isBotBlockedInRobots(robotsTxt, botName) {
  const lines = robotsTxt.split(/\r?\n/).map((line) => line.replace(/#.*$/, "").trim());
  const groups = [];
  let current = null;

  for (const line of lines) {
    if (!line) {
      current = null;
      continue;
    }
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();

    if (key === "user-agent") {
      if (!current || current.rules.length > 0) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if (current && (key === "allow" || key === "disallow")) {
      current.rules.push({ key, value });
    }
  }

  const target = botName.toLowerCase();
  const matched =
    groups.filter((g) => g.agents.includes(target)).length > 0
      ? groups.filter((g) => g.agents.includes(target))
      : groups.filter((g) => g.agents.includes("*"));

  const rootRules = matched.flatMap((g) => g.rules).filter((r) => r.value === "/");
  if (rootRules.length === 0) return false;
  return rootRules.some((r) => r.key === "disallow") && !rootRules.some((r) => r.key === "allow");
}

function extractStaticWords(html) {
  const cleaned = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned ? cleaned.split(" ").length : 0;
}

function inspectJsonLd(html) {
  const regex = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let total = 0;
  let valid = 0;
  let invalid = 0;
  let match;
  while ((match = regex.exec(html)) !== null) {
    total += 1;
    try {
      JSON.parse(match[1].trim());
      valid += 1;
    } catch {
      invalid += 1;
    }
  }
  return { total, valid, invalid };
}

async function main() {
  console.log(`\nAscryv GEO Kit — Static Readiness Check`);
  console.log(`Target: ${baseUrl.href}\n`);

  const [home, robots, sitemap, llms, llmsFull, mcpJson, agentCard] = await Promise.all([
    fetchText(baseUrl.href),
    fetchText(`${origin}/robots.txt`),
    fetchText(`${origin}/sitemap.xml`),
    fetchText(`${origin}/llms.txt`),
    fetchText(`${origin}/llms-full.txt`),
    fetchText(`${origin}/.well-known/mcp.json`),
    fetchText(`${origin}/.well-known/agent-card.json`),
  ]);

  const results = [];
  const push = (status, label, detail) => results.push({ status, label, detail });

  // 1. robots.txt AI search bots
  if (!robots.ok) {
    push("FAIL", "robots.txt", `HTTP ${robots.status || "ERR"} (${robots.error || "unreachable"})`);
  } else {
    const searchBots = ["OAI-SearchBot", "PerplexityBot", "Claude-User"];
    const blocked = searchBots.filter((bot) => isBotBlockedInRobots(robots.text, bot));
    if (blocked.length > 0) {
      push("FAIL", "AI Search Crawlers", `Blocked in robots.txt: ${blocked.join(", ")}`);
    } else {
      push("PASS", "AI Search Crawlers", "OAI-SearchBot, PerplexityBot, and Claude-User allowed");
    }
  }

  // 2. sitemap.xml
  if (sitemap.ok && /<(urlset|sitemapindex)\b/i.test(sitemap.text)) {
    push("PASS", "sitemap.xml", `HTTP ${sitemap.status} valid XML sitemap`);
  } else {
    push("WARN", "sitemap.xml", `Missing or invalid XML (HTTP ${sitemap.status || "ERR"})`);
  }

  // 3. llms.txt & llms-full.txt
  if (llms.ok && llms.text.trim().length > 40) {
    const extra = llmsFull.ok && llmsFull.text.trim().length > 80 ? " + /llms-full.txt found" : "";
    push("PASS", "/llms.txt", `HTTP ${llms.status} (${llms.text.length} chars)${extra}`);
  } else {
    push("WARN", "/llms.txt", `Missing or empty (HTTP ${llms.status || "ERR"})`);
  }

  // 4. .well-known discovery manifests
  const foundManifests = [];
  if (mcpJson.ok) {
    try {
      JSON.parse(mcpJson.text);
      foundManifests.push("mcp.json");
    } catch {}
  }
  if (agentCard.ok) {
    try {
      JSON.parse(agentCard.text);
      foundManifests.push("agent-card.json");
    } catch {}
  }
  if (foundManifests.length > 0) {
    push("PASS", "/.well-known Discovery", `Valid JSON manifests: ${foundManifests.join(", ")}`);
  } else {
    push("WARN", "/.well-known Discovery", "Neither /.well-known/mcp.json nor agent-card.json found");
  }

  // 5. Non-JS static HTML word count
  if (!home.ok) {
    push("FAIL", "Static HTML", `Target URL returned HTTP ${home.status || "ERR"}`);
  } else {
    const words = extractStaticWords(home.text);
    if (words >= 150) {
      push("PASS", "Static HTML Content", `${words} crawlable non-JS words`);
    } else {
      push("WARN", "Static HTML Content", `Only ${words} static words (risk of CSR-only blank shell)`);
    }

    // 6. JSON-LD syntax
    const jsonLd = inspectJsonLd(home.text);
    if (jsonLd.invalid > 0) {
      push("FAIL", "JSON-LD Structured Data", `${jsonLd.invalid} malformed JSON-LD block(s) detected`);
    } else if (jsonLd.valid > 0) {
      push("PASS", "JSON-LD Structured Data", `${jsonLd.valid} valid JSON-LD block(s) parsed`);
    } else {
      push("WARN", "JSON-LD Structured Data", "No application/ld+json blocks found on target page");
    }
  }

  for (const row of results) {
    const icon = row.status === "PASS" ? "[PASS]" : row.status === "WARN" ? "[WARN]" : "[FAIL]";
    console.log(`${icon} ${row.label.padEnd(26)} ${row.detail}`);
  }

  const failures = results.filter((r) => r.status === "FAIL").length;
  const warnings = results.filter((r) => r.status === "WARN").length;

  console.log(`\nSummary: ${results.length - failures - warnings} passed, ${warnings} warnings, ${failures} failed.`);
  console.log("Run the full 28-check Level 5 Readiness & 7-engine AI visibility audit free:");
  console.log("  https://www.ascryv.space\n");

  if (failures > 0) {
    process.exit(1);
  }
}

main();
