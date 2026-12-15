import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { CRASH_RULES } from "@/lib/crash/rules";
import { ErrorCategory } from "@/lib/crash/types";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "25 Common Minecraft Crash Errors & Instant Fixes (26.4 / Java 25)",
  description:
    "Browse step-by-step troubleshooting guides for the 25 most frequent Minecraft server & modded client crashes across Fabric, NeoForge, Forge, and Paper.",
};

const CATEGORY_ORDER: ErrorCategory[] = [
  "Java & Environment",
  "Memory & Performance",
  "Mod & Dependency",
  "Server-Side Only",
  "World & Config",
  "Graphics & Client",
];

export default function ErrorsIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{CRASH_RULES.length} Verified Crash Signatures</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#E6EDF3]">
            Minecraft Crash Error Guides
          </h1>
          <p className="max-w-2xl text-sm text-[#8B949E]">
            Every guide includes the exact crash signature, root cause,
            step-by-step fix, and a built-in local log verifier.
          </p>
        </div>

        <Link
          href="/crash-analyzer"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-[#0D1117] hover:bg-emerald-400 transition"
        >
          <span>Open Full Log Analyzer</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <AdSlot slotId="errors-index-top" format="horizontal" />

      <div className="space-y-10">
        {CATEGORY_ORDER.map((category) => {
          const rules = CRASH_RULES.filter((r) => r.category === category);
          if (rules.length === 0) return null;
          return (
            <section key={category} className="space-y-4">
              <h2 className="border-b border-[#30363D] pb-2 font-mono text-sm font-bold uppercase tracking-wider text-emerald-400">
                {category} ({rules.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rules.map((rule) => (
                  <Link
                    key={rule.id}
                    href={`/errors/${rule.slug}`}
                    className="group flex flex-col justify-between rounded-xl border border-[#30363D] bg-[#161B22] p-5 transition hover:border-emerald-500/50"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[#E6EDF3] group-hover:text-emerald-300 transition">
                        {rule.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#8B949E] leading-relaxed line-clamp-3">
                        {rule.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#30363D]/60 text-[11px] font-mono">
                      <span className="text-[#8B949E]">
                        {rule.loaders === "all"
                          ? "All Loaders"
                          : rule.loaders.join(" / ").toUpperCase()}
                      </span>
                      <span className="text-emerald-400">Read Fix →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
