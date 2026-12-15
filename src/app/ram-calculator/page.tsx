import type { Metadata } from "next";
import { Cpu } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { RamCalculatorWidget } from "@/components/RamCalculatorWidget";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title:
    "Minecraft Server RAM Calculator & Aikar / ZGC Flags Generator (26.4 Ready)",
  description:
    "Honest Minecraft server RAM calculator for 26.4 Deep Freeze, Paper, Fabric, NeoForge & heavy modpacks. Transparent RAM breakdown + 1-click Aikar's Flags & Generational ZGC.",
  keywords: [
    "minecraft server ram calculator",
    "minecraft 26.4 server requirements",
    "aikar flags generator",
    "minecraft zgc startup flags",
    "how much ram for modded minecraft server",
  ],
};

export default function RamCalculatorPage() {
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${SITE_CONFIG.name} Minecraft Server RAM & JVM Calculator`,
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
          <Cpu className="h-3.5 w-3.5" />
          <span>Transparent Formula · Aikar&apos;s Flags & Generational ZGC</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#E6EDF3]">
          Minecraft Server RAM & JVM Flags Calculator
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#8B949E]">
          Stop guessing whether your modded SMP needs 6GB, 8GB, or 16GB. Get an
          honest memory breakdown with container overhead protection and copy
          optimized startup flags tailored to Minecraft {SITE_CONFIG.latestMcVersion}{" "}
          (Java {SITE_CONFIG.latestJavaVersion}).
        </p>
      </div>

      <RamCalculatorWidget />

      <AdSlot slotId="calculator-bottom" format="horizontal" />
    </div>
  );
}
