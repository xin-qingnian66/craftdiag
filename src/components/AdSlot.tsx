"use client";

import { useEffect } from "react";
import { SITE_CONFIG } from "@/config/site";

interface AdSlotProps {
  slotId: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Clean AdSense slot that stays completely hidden until NEXT_PUBLIC_ADSENSE_CLIENT
 * is configured in Cloudflare Pages environment variables.
 */
export function AdSlot({
  slotId,
  format = "auto",
  className = "",
}: AdSlotProps) {
  useEffect(() => {
    if (!SITE_CONFIG.adsenseClient) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore adblocker or duplicate push errors
    }
  }, []);

  if (!SITE_CONFIG.adsenseClient) {
    return null;
  }

  return (
    <div
      className={`my-6 overflow-hidden rounded-xl border border-[#30363D]/70 bg-[#161B22]/50 p-2 text-center ${className}`}
    >
      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-[#8B949E]/70">
        Advertisement
      </div>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={SITE_CONFIG.adsenseClient}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
