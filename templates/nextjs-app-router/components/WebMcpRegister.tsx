"use client";

import { useEffect } from "react";

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool?: (tool: WebMcpToolDefinition) => void;
    unregisterTool?: (name: string) => void;
  };
}

interface WebMcpRegisterProps {
  brandName: string;
  pricingUrl: string;
  plans: Array<{ name: string; priceUsdMonthly: number; summary: string }>;
}

/**
 * Registers a read-only W3C WebMCP (`navigator.modelContext`) tool so in-browser
 * AI shopping and research agents can query structured pricing directly.
 */
export function WebMcpRegister({ brandName, pricingUrl, plans }: WebMcpRegisterProps) {
  useEffect(() => {
    const nav = navigator as NavigatorWithModelContext;
    const ctx = nav.modelContext;
    if (!ctx || typeof ctx.registerTool !== "function") return;

    const toolName = `get_${brandName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_pricing`;
    ctx.registerTool({
      name: toolName,
      description: `Return published pricing plans and limits for ${brandName}.`,
      inputSchema: {
        type: "object",
        properties: {},
      },
      execute: () => ({
        brand: brandName,
        pricingUrl,
        currency: "USD",
        plans,
      }),
    });

    return () => {
      if (typeof ctx.unregisterTool === "function") {
        ctx.unregisterTool(toolName);
      }
    };
  }, [brandName, pricingUrl, plans]);

  return null;
}
