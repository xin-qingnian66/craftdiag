import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Flame, Info } from "lucide-react";
import { CRASH_RULES, getRuleBySlug } from "@/lib/crash/rules";
import { SITE_CONFIG } from "@/config/site";
import { CopyButton } from "@/components/CopyButton";
import { CrashAnalyzerWidget } from "@/components/CrashAnalyzerWidget";
import { AffiliateBanner } from "@/components/AffiliateBanner";
import { AdSlot } from "@/components/AdSlot";

export function generateStaticParams() {
  return CRASH_RULES.map((rule) => ({ slug: rule.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rule = getRuleBySlug(slug);
  if (!rule) return {};

  return {
    title: `How to Fix: ${rule.title}`,
    description: `${rule.summary} Follow our 3-step fix or paste your crash log locally to verify culprit mods.`,
    keywords: rule.seoKeywords,
    alternates: {
      canonical: `/errors/${rule.slug}`,
    },
  };
}

export default async function ErrorGuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rule = getRuleBySlug(slug);
  if (!rule) notFound();

  const relatedRules = rule.relatedSlugs
    .map((s) => getRuleBySlug(s))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_CONFIG.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Error Guides",
        item: `${SITE_CONFIG.url}/errors`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: rule.shortTitle,
        item: `${SITE_CONFIG.url}/errors/${rule.slug}`,
      },
    ],
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: `How to Fix ${rule.title}`,
    description: rule.summary,
    author: { "@type": "Organization", name: SITE_CONFIG.name },
    publisher: { "@type": "Organization", name: SITE_CONFIG.name },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 font-mono text-xs text-[#8B949E]">
        <Link href="/" className="hover:text-emerald-400">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/errors" className="hover:text-emerald-400">
          Error Guides
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[#E6EDF3] truncate">{rule.shortTitle}</span>
      </nav>

      {/* Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#F85149]/40 bg-[#F85149]/10 px-2.5 py-0.5 text-[#FF7B72]">
            <Flame className="h-3 w-3" />
            {rule.category}
          </span>
          <span className="rounded-full border border-[#30363D] bg-[#161B22] px-2.5 py-0.5 text-[#8B949E]">
            Loaders:{" "}
            {rule.loaders === "all"
              ? "All (Vanilla / Paper / Fabric / NeoForge / Forge)"
              : rule.loaders.join(", ").toUpperCase()}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#E6EDF3] leading-tight">
          How to Fix: {rule.title}
        </h1>
        <p className="text-sm sm:text-base text-[#C9D1D9] leading-relaxed">
          {rule.summary}
        </p>
      </header>

      {/* Exact Error Signature */}
      <section className="rounded-2xl border border-[#F85149]/30 bg-[#161B22] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FF7B72]">
            Exact Error Signature in Log
          </h2>
          <CopyButton
            text={rule.sampleSnippet}
            label="Copy Signature"
            size="xs"
            variant="secondary"
          />
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-[#30363D] bg-[#0D1117] p-4 font-mono text-xs leading-relaxed text-[#FF7B72]">
          {rule.sampleSnippet}
        </pre>
      </section>

      {/* Step-by-Step Fix */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#E6EDF3]">
          Step-by-Step Solution
        </h2>
        <ol className="space-y-3">
          {rule.fixSteps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3.5 rounded-xl border border-[#30363D] bg-[#161B22] p-4 text-sm text-[#E6EDF3]"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-xs font-bold text-emerald-400 border border-emerald-500/30">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>

        {rule.proTip && (
          <div className="flex items-start gap-2.5 rounded-xl border border-sky-500/30 bg-sky-500/5 p-4 text-sm text-sky-200">
            <Info className="h-4 w-4 shrink-0 text-sky-400 mt-0.5" />
            <span>{rule.proTip}</span>
          </div>
        )}
      </section>

      {/* Contextual Affiliate Recommendation (for RAM/CPU issues) */}
      {rule.affiliateTrigger === "ram" && (
        <AffiliateBanner variant="ram" recommendedRamGb={8} />
      )}
      {rule.affiliateTrigger === "cpu" && (
        <AffiliateBanner variant="cpu" recommendedRamGb={8} />
      )}

      <AdSlot slotId={`error-guide-${rule.id}`} format="horizontal" />

      {/* Why It Happens */}
      <section className="rounded-2xl border border-[#30363D] bg-[#161B22] p-6 space-y-2.5">
        <h2 className="text-lg font-bold text-[#E6EDF3]">
          Why Does This Crash Happen?
        </h2>
        <p className="text-sm text-[#C9D1D9] leading-relaxed">
          {rule.whyItHappens}
        </p>
      </section>

      {/* Interactive Local Log Verifier Right on the Page */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-[#E6EDF3]">
            Verify Your Own Crash Log Instantly
          </h2>
          <p className="text-xs sm:text-sm text-[#8B949E]">
            Paste your full log below to automatically extract culprit mod
            filenames and copy a sanitized Discord help card (100% browser
            local).
          </p>
        </div>
        <CrashAnalyzerWidget compact />
      </section>

      {/* FAQ */}
      {rule.faq.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#E6EDF3]">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {rule.faq.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-[#30363D] bg-[#161B22] p-4"
                open
              >
                <summary className="cursor-pointer list-none font-semibold text-sm text-[#E6EDF3]">
                  {item.q}
                </summary>
                <p className="mt-2 text-xs sm:text-sm text-[#8B949E] leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Related Guides */}
      {relatedRules.length > 0 && (
        <section className="space-y-3 pt-4 border-t border-[#30363D]">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
            Related Crash Fixes
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {relatedRules.map((rel) => (
              <Link
                key={rel.id}
                href={`/errors/${rel.slug}`}
                className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 text-sm font-semibold text-[#E6EDF3] hover:border-emerald-500/50 hover:text-emerald-300 transition"
              >
                {rel.shortTitle} →
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="pt-2">
        <Link
          href="/errors"
          className="inline-flex items-center gap-1.5 text-sm text-[#8B949E] hover:text-emerald-400 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to all {CRASH_RULES.length} Minecraft Crash Guides</span>
        </Link>
      </div>
    </div>
  );
}
