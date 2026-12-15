"use client";

import Link from "next/link";
import { CRASH_RULES } from "@/lib/crash/rules";
import { HomeToolTabs } from "@/components/HomeToolTabs";
import { AdSlot } from "@/components/AdSlot";
import { FeedbackSection } from "@/components/FeedbackSection";
import { useLang } from "@/components/LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";
import { getLocalizedRule } from "@/lib/i18n/rulesI18n";

export function HomeClientShell() {
  const { lang } = useLang();
  const t = getUiBundle(lang).home;
  const featuredGuides = CRASH_RULES.slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-10">
      <section className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#E6EDF3]">
          {t.title}
        </h1>
        <p className="text-xs sm:text-sm text-[#8B949E]">{t.subtitle}</p>
      </section>

      <section>
        <HomeToolTabs />
      </section>

      <AdSlot slotId="home-mid-banner" format="horizontal" />

      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
            {t.commonFixes}
          </h2>
          <Link
            href="/errors"
            className="text-xs text-emerald-400 hover:underline"
          >
            {t.allGuides}
          </Link>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredGuides.map((rule) => {
            const loc = getLocalizedRule(rule, lang);
            return (
              <Link
                key={rule.id}
                href={`/errors/${rule.slug}`}
                className="flex items-center justify-between rounded-lg border border-[#30363D] bg-[#161B22] px-3.5 py-2.5 text-xs font-medium text-[#E6EDF3] hover:border-emerald-500/50 hover:text-emerald-300 transition"
              >
                <span className="truncate">{loc.shortTitle}</span>
                <span className="ml-2 shrink-0 text-[#8B949E]">→</span>
              </Link>
            );
          })}
        </div>
      </section>

      <FeedbackSection />
    </div>
  );
}
