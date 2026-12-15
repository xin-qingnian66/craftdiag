import type { Metadata } from "next";
import { GitCompare } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { ModDiffWidget } from "@/components/ModDiffWidget";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title:
    "Minecraft Mod List Diff & Binary Search Helper (Isolate Render / Visual Bugs)",
  description:
    "Compare two Minecraft /mods folders or latest.log files locally to spot added, updated, and removed mods. Auto-flags high-risk render/shader mods (Iris, Flywheel, Simple Clouds, Wakes) and runs a 1-click binary search bisect.",
  keywords: [
    "minecraft mod list diff",
    "minecraft binary search mod crash",
    "minecraft modpack bisect helper",
    "compare minecraft mods folder",
    "minecraft silent render bug fix",
  ],
};

export default function ModDiffPage() {
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${SITE_CONFIG.name} Minecraft Mod Diff & Binary Search Helper`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />

      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
          <GitCompare className="h-3.5 w-3.5" />
          <span>100% Local · Mod Diff + Render Risk Tagger + Bisect</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E6EDF3]">
          Minecraft Mod List Diff & Binary Search Helper
        </h1>
        <p className="max-w-2xl text-xs sm:text-sm text-[#8B949E]">
          Drop your before/after{" "}
          <code className="font-mono text-[#E6EDF3]">/mods</code> folders or{" "}
          <code className="font-mono text-[#E6EDF3]">latest.log</code> files to
          see every added, updated, and removed mod, flag high-risk render mods,
          and bisect the culprit in 4–6 launches.
        </p>
      </div>

      <ModDiffWidget />

      <AdSlot slotId="mod-diff-bottom" format="horizontal" />
    </div>
  );
}
