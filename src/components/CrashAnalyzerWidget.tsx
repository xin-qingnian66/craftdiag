"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  ClipboardPaste,
  Eye,
  FileWarning,
  Layers,
  Trash2,
  Upload,
} from "lucide-react";
import { analyzeCrashLog } from "@/lib/crash/analyzer";
import { DEMO_LOG_SAMPLES } from "@/lib/crash/samples";
import { SilentFinding } from "@/lib/crash/types";
import { CopyButton } from "./CopyButton";
import { AffiliateBanner } from "./AffiliateBanner";
import { PrivacyBadge } from "./PrivacyBadge";
import { InteractiveCursorTour, TourStep } from "./InteractiveCursorTour";
import { useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";
import { getLocalizedRule } from "@/lib/i18n/rulesI18n";

interface CrashAnalyzerWidgetProps {
  compact?: boolean;
  initialText?: string;
}

const MAX_TEXTAREA_CHARS = 250_000;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CrashAnalyzerWidget({
  compact = false,
  initialText = "",
}: CrashAnalyzerWidgetProps) {
  const { lang } = useLang();
  const t = getUiBundle(lang).analyzer;

  const [logText, setLogText] = useState(initialText);
  // Holds massive debug.log / latest.log in memory without freezing the <textarea> DOM
  const [largeFileLog, setLargeFileLog] = useState<{
    name: string;
    size: number;
    content: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeContent = largeFileLog ? largeFileLog.content : logText;

  const result = useMemo(() => {
    if (!activeContent.trim()) return null;
    return analyzeCrashLog(activeContent);
  }, [activeContent]);

  async function handleFile(file: File) {
    if (!file) return;
    setFileName(file.name);
    const content = await file.text();
    if (content.length > MAX_TEXTAREA_CHARS) {
      setLargeFileLog({ name: file.name, size: file.size, content });
      setLogText("");
    } else {
      setLargeFileLog(null);
      setLogText(content);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  async function handlePasteClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setFileName(null);
        if (text.length > MAX_TEXTAREA_CHARS) {
          setLargeFileLog({
            name: "pasted.log",
            size: text.length,
            content: text,
          });
          setLogText("");
        } else {
          setLargeFileLog(null);
          setLogText(text);
        }
      }
    } catch {
      // Ignore permission decline
    }
  }

  function clearAll() {
    setLogText("");
    setLargeFileLog(null);
    setFileName(null);
  }

  const primaryLoc = result?.primaryIssue
    ? getLocalizedRule(result.primaryIssue.rule, lang)
    : null;

  const silent = result?.silentDiagnostics;
  const hasSilentFindings = Boolean(
    silent &&
      (silent.renderWarnings.length > 0 ||
        silent.mixinWarnings.length > 0 ||
        silent.skippedItems.length > 0 ||
        silent.otherErrors.length > 0)
  );

  function renderFindingGroup(
    title: string,
    items: SilentFinding[],
    accent: "amber" | "violet" | "sky" | "red"
  ) {
    if (items.length === 0) return null;
    const badgeColors = {
      amber: "text-amber-300 border-amber-500/30 bg-amber-500/10",
      violet: "text-violet-300 border-violet-500/30 bg-violet-500/10",
      sky: "text-sky-300 border-sky-500/30 bg-sky-500/10",
      red: "text-[#FF7B72] border-[#F85149]/30 bg-[#F85149]/10",
    }[accent];

    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${badgeColors}`}
          >
            {title} ({items.length})
          </span>
        </div>
        <div className="space-y-1.5">
          {items.map((item, idx) => (
            <div
              key={`${item.lineNumber}-${idx}`}
              className="flex items-start justify-between gap-2 rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 font-mono text-[11px]"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="break-all text-[#E6EDF3]">
                  <span className="mr-2 text-[#8B949E]">L{item.lineNumber}</span>
                  <span
                    className={
                      item.level === "ERROR"
                        ? "text-[#FF7B72]"
                        : "text-amber-200"
                    }
                  >
                    {item.text}
                  </span>
                </div>
                {item.suspectedMods.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.suspectedMods.map((mod) => (
                      <CopyButton
                        key={mod}
                        text={mod}
                        label={mod}
                        copiedLabel={t.copied}
                        size="xs"
                        variant="ghost"
                      />
                    ))}
                  </div>
                )}
              </div>
              <CopyButton
                text={item.text}
                label={t.copyLine}
                copiedLabel={t.copied}
                size="xs"
                variant="ghost"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const isZh = lang === "zh" || lang === "zh-TW";
  const crashTourSteps: TourStep[] = [
    {
      target: "crash-drop",
      text: isZh
        ? "拖入 crash-report.txt、latest.log 或 debug.log"
        : "Drop crash-report.txt, latest.log, or debug.log here",
    },
    {
      target: "crash-actions",
      text: isZh
        ? "点这里粘贴日志或选择本地文件"
        : "Paste from clipboard or select a log file",
    },
    {
      target: "crash-demo",
      text: isZh
        ? "点击示例可查看解析结果"
        : "Click a sample log to see the output",
      onEnter: () => {
        const s = DEMO_LOG_SAMPLES[3] || DEMO_LOG_SAMPLES[0];
        setLargeFileLog(null);
        setFileName(`${s.id}.log`);
        setLogText(s.content);
      },
    },
    {
      target: "crash-result",
      text: isZh
        ? "下方显示报错定位、修复步骤和去隐私摘要"
        : "Shows matched errors, fix steps, and a sanitized summary",
    },
  ];

  return (
    <div className="space-y-4">
      <div
        data-tour="crash-drop"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border bg-[#161B22] transition ${
          isDragging ? "border-emerald-400" : "border-[#30363D]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-[#8B949E]">
              {fileName || "crash-report.txt / latest.log / debug.log"}
            </span>
            <PrivacyBadge />
            {!compact && (
              <InteractiveCursorTour
                steps={crashTourSteps}
                buttonLabel={isZh ? "使用教程" : "Guide"}
              />
            )}
          </div>

          <div data-tour="crash-actions" className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePasteClipboard}
              className="inline-flex items-center gap-1 rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1 font-mono text-xs text-[#E6EDF3] hover:border-emerald-500/50 transition cursor-pointer"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              <span>{t.paste}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1 font-mono text-xs text-[#E6EDF3] hover:border-emerald-500/50 transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{t.upload}</span>
            </button>
            {(logText || largeFileLog) && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 rounded-md border border-[#30363D] bg-[#0D1117] px-2 py-1 font-mono text-xs text-[#8B949E] hover:text-[#F85149] transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.log,.crash"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </div>
        </div>

        <div className="p-3.5">
          {largeFileLog ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-[#0D1117] px-4 py-4">
              <div className="flex items-center gap-2.5">
                <FileWarning className="h-5 w-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-mono text-xs font-semibold text-[#E6EDF3]">
                    {largeFileLog.name} ({formatFileSize(largeFileLog.size)})
                  </div>
                  <div className="text-xs text-[#8B949E]">
                    {t.largeFileLoaded}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={clearAll}
                className="rounded-md border border-[#30363D] bg-[#161B22] px-2.5 py-1 font-mono text-xs text-[#C9D1D9] hover:text-white cursor-pointer"
              >
                Clear
              </button>
            </div>
          ) : (
            <textarea
              value={logText}
              onChange={(e) => setLogText(e.target.value)}
              rows={compact ? 5 : 8}
              spellCheck={false}
              placeholder={t.placeholder}
              className="w-full resize-y rounded-lg border border-[#30363D] bg-[#0D1117] p-3 font-mono text-xs leading-relaxed text-[#E6EDF3] placeholder:text-[#8B949E]/60 focus:border-emerald-500/70 focus:outline-none"
            />
          )}

          <div data-tour="crash-demo" className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] text-[#8B949E]">
              {t.demo}
            </span>
            {DEMO_LOG_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setLargeFileLog(null);
                  setFileName(`${sample.id}.log`);
                  setLogText(sample.content);
                }}
                className="rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1 text-xs text-[#C9D1D9] hover:border-emerald-500/50 hover:text-emerald-300 transition cursor-pointer"
              >
                {t.demoLabels[sample.id] || sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {result && (
        <div data-tour="crash-result" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded bg-[#161B22] border border-[#30363D] px-2 py-0.5 text-[#E6EDF3]">
              MC {result.metadata.mcVersion || "?"}
            </span>
            <span className="rounded bg-[#161B22] border border-[#30363D] px-2 py-0.5 text-emerald-300">
              {result.metadata.loaderLabel}
            </span>
            <span className="rounded bg-[#161B22] border border-[#30363D] px-2 py-0.5 text-[#E6EDF3]">
              Java {result.metadata.javaVersion || "?"}
            </span>
            {result.metadata.allocatedRam && (
              <span className="rounded bg-[#161B22] border border-[#30363D] px-2 py-0.5 text-sky-300">
                RAM {result.metadata.allocatedRam}
              </span>
            )}
            {result.metadata.modCount !== null && (
              <span className="rounded bg-[#161B22] border border-[#30363D] px-2 py-0.5 text-violet-300">
                {result.metadata.modCount} Mods
              </span>
            )}
            {silent && silent.noiseLinesFiltered > 0 && (
              <span className="ml-auto rounded bg-[#161B22] border border-[#30363D] px-2 py-0.5 text-[#8B949E]">
                {silent.noiseLinesFiltered.toLocaleString()} {t.silentFiltered}
              </span>
            )}
          </div>

          {/* 1. Hard Crash Diagnosis (if matched) */}
          {result.primaryIssue && primaryLoc ? (
            <div className="rounded-xl border border-[#F85149]/40 bg-[#161B22] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#E6EDF3]">
                    {primaryLoc.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#8B949E]">
                    {primaryLoc.summary}
                  </p>
                </div>
                <Link
                  href={`/errors/${result.primaryIssue.rule.slug}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1 text-xs text-emerald-400 hover:border-emerald-500/50"
                >
                  <span>{t.fullGuide}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>

              {result.primaryIssue.matchedLine && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#F85149]/30 bg-[#0D1117] px-3 py-2.5">
                  <code className="break-all font-mono text-xs text-[#FF7B72]">
                    {result.primaryIssue.matchedLine}
                  </code>
                  <CopyButton
                    text={result.primaryIssue.matchedLine}
                    label={t.copyLine}
                    copiedLabel={t.copied}
                    size="xs"
                    variant="ghost"
                  />
                </div>
              )}

              {result.primaryIssue.culprits.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2.5">
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="font-mono text-xs text-amber-300">
                    {t.culprit}
                  </span>
                  {result.primaryIssue.culprits.map((culprit) => (
                    <CopyButton
                      key={culprit}
                      text={culprit}
                      label={culprit}
                      copiedLabel={t.copied}
                      size="xs"
                      variant="secondary"
                    />
                  ))}
                </div>
              )}

              <ol className="space-y-2">
                {primaryLoc.fixSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-[#E6EDF3]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-[11px] font-bold text-emerald-400">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>

              {result.suggestedFlags && (
                <div className="rounded-lg border border-emerald-500/30 bg-[#0D1117] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-emerald-400">
                      {t.adjustedCmd}
                    </span>
                    <CopyButton
                      text={result.suggestedFlags}
                      label={t.copyCmd}
                      copiedLabel={t.copied}
                      size="xs"
                      variant="primary"
                    />
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-xs text-[#C9D1D9]">
                    {result.suggestedFlags}
                  </pre>
                </div>
              )}
            </div>
          ) : hasSilentFindings && silent ? (
            /* 2. Silent / Render / Mixin Diagnostics for latest.log & debug.log */
            <div className="rounded-xl border border-amber-500/40 bg-[#161B22] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-amber-400 shrink-0" />
                  <h2 className="text-base font-bold text-[#E6EDF3]">
                    {t.silentTitle}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#8B949E]">
                  {silent.errorCount} ERROR · {silent.warnCount} WARN
                </span>
              </div>

              {silent.suspectedVisualMods.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2.5">
                  <Layers className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="font-mono text-xs text-amber-300">
                    {t.visualModsFlagged}
                  </span>
                  {silent.suspectedVisualMods.map((mod) => (
                    <CopyButton
                      key={mod}
                      text={mod}
                      label={mod}
                      copiedLabel={t.copied}
                      size="xs"
                      variant="secondary"
                    />
                  ))}
                </div>
              )}

              {silent.recommendations.length > 0 && (
                <ol className="space-y-2">
                  {silent.recommendations.map((rec, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#E6EDF3]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 font-mono text-[11px] font-bold text-amber-300">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{rec}</span>
                    </li>
                  ))}
                </ol>
              )}

              <div className="space-y-4 pt-1">
                {renderFindingGroup(t.renderGroup, silent.renderWarnings, "amber")}
                {renderFindingGroup(t.mixinGroup, silent.mixinWarnings, "violet")}
                {renderFindingGroup(t.skippedGroup, silent.skippedItems, "sky")}
                {renderFindingGroup(t.otherGroup, silent.otherErrors, "red")}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/30 bg-[#161B22] p-4 text-sm text-[#C9D1D9]">
              {t.unlisted}
            </div>
          )}

          {result.primaryIssue?.rule.affiliateTrigger === "ram" && (
            <AffiliateBanner
              variant="ram"
              recommendedRamGb={
                result.metadata.allocatedRam
                  ? Math.min(
                      16,
                      Math.max(
                        8,
                        Math.ceil(parseFloat(result.metadata.allocatedRam)) + 4
                      )
                    )
                  : 8
              }
              mcVersion={result.metadata.mcVersion || "26.4"}
            />
          )}
          {result.primaryIssue?.rule.affiliateTrigger === "cpu" && (
            <AffiliateBanner
              variant="cpu"
              recommendedRamGb={8}
              mcVersion={result.metadata.mcVersion || "26.4"}
            />
          )}

          <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#8B949E]">
                {t.discordTitle}
              </span>
              <CopyButton
                text={result.discordHelpCard}
                label={t.copyDiscord}
                copiedLabel={t.copiedDiscord}
                size="xs"
                variant="primary"
              />
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-[#30363D] bg-[#0D1117] p-3 font-mono text-xs text-[#C9D1D9]">
              {result.discordHelpCard}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
