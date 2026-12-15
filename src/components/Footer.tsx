"use client";

import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";

export function Footer() {
  const { lang } = useLang();
  const t = getUiBundle(lang).footer;

  return (
    <footer className="mt-16 border-t border-[#30363D]/70 bg-[#0D1117]/80">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-[#8B949E] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono font-semibold text-[#E6EDF3]">
            {SITE_CONFIG.name}
          </span>
          <span>·</span>
          <span>{t.local}</span>
          <span>·</span>
          <Link href="/errors" className="hover:text-emerald-400 transition">
            {t.index}
          </Link>
        </div>
        <p className="text-[11px] text-[#8B949E]/80">{t.disclaimer}</p>
      </div>
    </footer>
  );
}
