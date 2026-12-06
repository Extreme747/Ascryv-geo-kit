import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://yourcompany.com";

/**
 * Set to `false` if your IP policy disallows model training crawlers while
 * still allowing real-time AI search retrieval bots to cite your pages.
 */
const ALLOW_AI_TRAINING_BOTS = true;

export default function robots(): MetadataRoute.Robots {
  const disallowedPrivatePaths = ["/api/", "/dashboard/", "/admin/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowedPrivatePaths,
      },
      // Real-time AI search & live-retrieval agents (always allow for citations)
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Perplexity-User",
          "Claude-SearchBot",
          "Claude-User",
          "Googlebot",
          "Bingbot",
          "Applebot",
        ],
        allow: "/",
        disallow: disallowedPrivatePaths,
      },
      // Model pre-training crawlers (configurable independently from AI search)
      {
        userAgent: ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot", "Bytespider"],
        ...(ALLOW_AI_TRAINING_BOTS
          ? { allow: "/", disallow: disallowedPrivatePaths }
          : { disallow: "/" }),
      },
    ],
    sitemap: `${SITE_URL.replace(/\/+$/, "")}/sitemap.xml`,
    host: SITE_URL.replace(/\/+$/, ""),
  };
}
