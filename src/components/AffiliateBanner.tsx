"use client";

import { ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";

interface AffiliateBannerProps {
  variant: "ram" | "cpu" | "calculator";
  recommendedRamGb?: number;
  mcVersion?: string;
}

export function AffiliateBanner({
  variant,
  recommendedRamGb = 8,
  mcVersion = SITE_CONFIG.latestMcVersion,
}: AffiliateBannerProps) {
  const { lang } = useLang();
  const t = getUiBundle(lang).affiliate;
  const host = SITE_CONFIG.affiliates.primary;

  const title =
    variant === "cpu"
      ? t.cpuTitle(mcVersion)
      : t.ramTitle(recommendedRamGb, mcVersion);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-emerald-500/30 bg-[#161B22] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5">
        <div className="text-sm font-semibold text-[#E6EDF3]">{title}</div>
        <div className="text-xs text-[#8B949E]">
          {host.name} · {t.partnerNote}
        </div>
      </div>

      <a
        href={host.baseUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-[#0D1117] transition hover:bg-emerald-400"
      >
        <span>{t.cta(recommendedRamGb)}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
