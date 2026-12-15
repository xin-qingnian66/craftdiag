import type { Metadata } from "next";
import { Package } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { WorldModFinderWidget } from "@/components/WorldModFinderWidget";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title:
    "Minecraft World Version Checker & Compatible Mod Downloader (level.dat)",
  description:
    "Drop your Minecraft world folder or level.dat to auto-detect your exact MC version & mod loader, then search and 1-click download exact matching .jar mods and required dependencies from Modrinth.",
  keywords: [
    "minecraft level.dat version checker",
    "find compatible minecraft mods for world",
    "minecraft mod version matcher",
    "modrinth exact jar downloader",
    "check minecraft world version online",
  ],
};

export default function ModFinderPage() {
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${SITE_CONFIG.name} Minecraft World Version Checker & Mod Finder`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />

      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
          <Package className="h-3.5 w-3.5" />
          <span>Local level.dat Reader · Direct Modrinth .jar Downloads</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#E6EDF3]">
          World Version Detector & Compatible Mod Finder
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#8B949E]">
          Drop your Minecraft world folder or{" "}
          <code className="font-mono text-[#E6EDF3]">level.dat</code> to
          automatically detect your exact version and loader — then search and
          download exact matching{" "}
          <code className="font-mono text-[#E6EDF3]">.jar</code> mods (plus
          required dependencies) so you never trigger version-mismatch crashes.
        </p>
      </div>

      <WorldModFinderWidget />

      <AdSlot slotId="mod-finder-bottom" format="horizontal" />
    </div>
  );
}
