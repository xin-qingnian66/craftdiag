import type { Metadata } from "next";
import { Terminal } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { CrashAnalyzerWidget } from "@/components/CrashAnalyzerWidget";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "Minecraft Crash Log Analyzer — Instant Mod & Server Log Fixer (26.4)",
  description:
    "Paste or drag your Minecraft crash-report.txt or latest.log to instantly detect culprit mods, Java 25 errors, Mixin conflicts, and OOM crashes. 100% local & private.",
  keywords: [
    "minecraft crash log analyzer",
    "minecraft crash report reader",
    "latest.log analyzer",
    "fabric neoforge forge crash fixer",
    "minecraft 26.4 crash fix",
  ],
};

export default function CrashAnalyzerPage() {
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${SITE_CONFIG.name} Minecraft Crash Log Analyzer`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />

      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
          <Terminal className="h-3.5 w-3.5" />
          <span>100% Client-Side Diagnostic Engine</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#E6EDF3]">
          Minecraft Crash Log Analyzer
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#8B949E]">
          Drop a <code className="font-mono text-[#E6EDF3]">crash-report.txt</code>{" "}
          or <code className="font-mono text-[#E6EDF3]">latest.log</code> from
          Fabric, NeoForge, Forge, Paper, or Vanilla. Instantly spot culprit
          mods, copy filenames in one click, and generate a privacy-sanitized
          Discord help card.
        </p>
      </div>

      <CrashAnalyzerWidget />

      <AdSlot slotId="analyzer-bottom" format="horizontal" />
    </div>
  );
}
