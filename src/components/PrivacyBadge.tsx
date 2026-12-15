"use client";

import { ShieldCheck } from "lucide-react";
import { useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";

export function PrivacyBadge() {
  const { lang } = useLang();
  const text = getUiBundle(lang).privacyBadge;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
      <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-400" />
      <span>{text}</span>
    </span>
  );
}
