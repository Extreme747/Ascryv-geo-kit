/**
 * Server Component emitting safe Schema.org SoftwareApplication + Offer + FAQPage JSON-LD.
 * Render this directly inside your static/SSR `/pricing` page so non-JS AI retrieval bots
 * can verify plans and pricing unambiguously without hydrating client state.
 */

export interface PlanOffer {
  name: string;
  price: number;
  priceCurrency?: string;
  description: string;
  url: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

interface JsonLdOfferProps {
  brandName: string;
  siteUrl: string;
  category: string;
  description: string;
  sameAs?: string[];
  offers: PlanOffer[];
  faqs?: FaqEntry[];
}

function serializeJsonLd(data: unknown): string {
  // Prevent accidental `</script>` breakouts in inline JSON-LD scripts
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function JsonLdOffer({
  brandName,
  siteUrl,
  category,
  description,
  sameAs = [],
  offers,
  faqs = [],
}: JsonLdOfferProps) {
  const canonical = siteUrl.replace(/\/+$/, "");

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": `${canonical}/#organization`,
      name: brandName,
      url: canonical,
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${canonical}/#software`,
      name: brandName,
      url: canonical,
      applicationCategory: category,
      operatingSystem: "Web",
      description,
      publisher: { "@id": `${canonical}/#organization` },
      offers: offers.map((offer) => ({
        "@type": "Offer",
        name: offer.name,
        price: offer.price.toFixed(2),
        priceCurrency: offer.priceCurrency ?? "USD",
        description: offer.description,
        url: offer.url,
        availability: "https://schema.org/InStock",
      })),
    },
  ];

  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd({
          "@context": "https://schema.org",
          "@graph": graph,
        }),
      }}
    />
  );
}
