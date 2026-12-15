"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  FolderOpen,
  GitCompare,
  RotateCcw,
  Split,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  DEMO_MOD_DIFF,
  diffModLists,
  ModEntry,
  parseModListFromText,
} from "@/lib/diff/modDiff";
import { CopyButton } from "./CopyButton";
import { PrivacyBadge } from "./PrivacyBadge";
import { InteractiveCursorTour, TourStep } from "./InteractiveCursorTour";
import { useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";

async function collectFileNamesFromDrop(
  dataTransfer: DataTransfer
): Promise<string> {
  const jarNames: string[] = [];
  let singleLogFile: File | null = null;

  async function walkEntry(entry: FileSystemEntry) {
    if (entry.isFile) {
      const lower = entry.name.toLowerCase();
      if (lower.endsWith(".jar") || lower.endsWith(".jar.disabled")) {
        jarNames.push(entry.name);
      } else if (
        !singleLogFile &&
        (lower.endsWith(".log") || lower.endsWith(".txt"))
      ) {
        singleLogFile = await new Promise<File | null>((resolve) =>
          (entry as FileSystemFileEntry).file(resolve, () => resolve(null))
        );
      }
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      let batch: FileSystemEntry[] = [];
      do {
        batch = await new Promise<FileSystemEntry[]>((resolve) =>
          reader.readEntries(resolve, () => resolve([]))
        );
        for (const child of batch) {
          await walkEntry(child);
        }
      } while (batch.length > 0);
    }
  }

  const items = dataTransfer.items;
  if (items && items.length > 0) {
    for (let i = 0; i < items.length; i++) {
      const entry = items[i].webkitGetAsEntry?.();
      if (entry) await walkEntry(entry);
    }
  }

  if (jarNames.length > 0) return jarNames.sort().join("\n");
  if (singleLogFile) return await (singleLogFile as File).text();

  // Fallback to FileList
  const files = Array.from(dataTransfer.files || []);
  const directJars = files
    .map((f) => f.name)
    .filter((n) => /\.jar(\.disabled)?$/i.test(n));
  if (directJars.length > 0) return directJars.sort().join("\n");
  if (files[0]) return await files[0].text();
  return "";
}

async function collectFromFileInput(files: FileList): Promise<string> {
  const arr = Array.from(files);
  const jars = arr
    .map((f) => f.name)
    .filter((n) => /\.jar(\.disabled)?$/i.test(n));
  if (jars.length > 0) return jars.sort().join("\n");
  if (arr[0]) return await arr[0].text();
  return "";
}

export function ModDiffWidget() {
  const { lang } = useLang();
  const t = getUiBundle(lang).modDiff;

  const [beforeText, setBeforeText] = useState("");
  const [afterText, setAfterText] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "render">("all");
  const [dragSide, setDragSide] = useState<"before" | "after" | null>(null);

  // Interactive Binary Search State
  const [bisectHistory, setBisectHistory] = useState<ModEntry[][]>([]);

  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);

  const beforeMods = useMemo(
    () => (beforeText.trim() ? parseModListFromText(beforeText) : []),
    [beforeText]
  );
  const afterMods = useMemo(
    () => (afterText.trim() ? parseModListFromText(afterText) : []),
    [afterText]
  );

  const diff = useMemo(() => {
    if (beforeMods.length === 0 && afterMods.length === 0) return null;
    return diffModLists(beforeMods, afterMods);
  }, [beforeMods, afterMods]);

  const currentSuspects =
    bisectHistory.length > 0 ? bisectHistory[bisectHistory.length - 1] : null;
  const mid = currentSuspects ? Math.ceil(currentSuspects.length / 2) : 0;
  const activeHalf = currentSuspects ? currentSuspects.slice(0, mid) : [];
  const holdOutHalf = currentSuspects ? currentSuspects.slice(mid) : [];
  const estSteps =
    bisectHistory.length > 0
      ? Math.max(1, Math.ceil(Math.log2(Math.max(2, bisectHistory[0].length))))
      : 0;

  function startBisect(pool: ModEntry[]) {
    if (pool.length === 0) return;
    setBisectHistory([pool]);
  }

  function handleBisectChoice(inActiveHalf: boolean) {
    if (!currentSuspects || currentSuspects.length <= 1) return;
    const next = inActiveHalf ? activeHalf : holdOutHalf;
    if (next.length > 0) {
      setBisectHistory((prev) => [...prev, next]);
    }
  }

  const visibleAdded = diff
    ? filterMode === "render"
      ? diff.added.filter((m) => m.risk === "render")
      : diff.added
    : [];
  const visibleUpdated = diff
    ? filterMode === "render"
      ? diff.updated.filter((m) => m.risk === "render")
      : diff.updated
    : [];

  const isZh = lang === "zh" || lang === "zh-TW";
  const diffTourSteps: TourStep[] = [
    {
      target: "diff-before",
      text: isZh
        ? "拖入旧的 /mods 文件夹或日志（没有可不填）"
        : "Drop your old /mods folder or log (optional)",
    },
    {
      target: "diff-after",
      text: isZh
        ? "拖入当前的 /mods 文件夹或 latest.log"
        : "Drop your current /mods folder or latest.log",
    },
    {
      target: "diff-summary",
      text: isZh
        ? "对比新增和更新的 Mod，渲染类会标黄"
        : "Lists added & updated mods, highlighting render mods",
      onEnter: () => {
        setBeforeText(DEMO_MOD_DIFF.before);
        setAfterText(DEMO_MOD_DIFF.after);
        setBisectHistory([]);
      },
    },
    {
      target: "diff-bisect-box",
      text: isZh
        ? "把右侧灰色列表移出 /mods 后进游戏测试"
        : "Move the gray list out of /mods and launch the game",
      onEnter: () => {
        const b = parseModListFromText(DEMO_MOD_DIFF.before);
        const a = parseModListFromText(DEMO_MOD_DIFF.after);
        const d = diffModLists(b, a);
        const renderPool = d.added.filter((m) => m.risk === "render");
        setBisectHistory([renderPool.length > 0 ? renderPool : d.added]);
      },
    },
    {
      target: "diff-bisect-buttons",
      text: isZh
        ? "按游戏测试结果点击对应按钮，缩小范围"
        : "Click the matching result to narrow down the list",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Action & Privacy Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <PrivacyBadge />
          <InteractiveCursorTour
            steps={diffTourSteps}
            buttonLabel={isZh ? "使用教程" : "Guide"}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setBeforeText(DEMO_MOD_DIFF.before);
              setAfterText(DEMO_MOD_DIFF.after);
              setBisectHistory([]);
            }}
            className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-300 hover:bg-emerald-500 hover:text-[#0D1117] transition cursor-pointer"
          >
            {t.loadDemo}
          </button>
          {(beforeText || afterText) && (
            <button
              type="button"
              onClick={() => {
                setBeforeText("");
                setAfterText("");
                setBisectHistory([]);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-[#30363D] bg-[#161B22] px-2.5 py-1 font-mono text-xs text-[#8B949E] hover:text-[#F85149] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.clear}</span>
            </button>
          )}
        </div>
      </div>

      {/* Dual Drop Zones: Before vs After */}
      <div className="grid gap-4 md:grid-cols-2">
        {(["before", "after"] as const).map((side) => {
          const isBefore = side === "before";
          const val = isBefore ? beforeText : afterText;
          const setVal = isBefore ? setBeforeText : setAfterText;
          const count = isBefore ? beforeMods.length : afterMods.length;
          const inputRef = isBefore ? beforeInputRef : afterInputRef;

          return (
            <div
              key={side}
              data-tour={isBefore ? "diff-before" : "diff-after"}
              onDragOver={(e) => {
                e.preventDefault();
                setDragSide(side);
              }}
              onDragLeave={() => setDragSide(null)}
              onDrop={async (e) => {
                e.preventDefault();
                setDragSide(null);
                const extracted = await collectFileNamesFromDrop(e.dataTransfer);
                if (extracted) {
                  setVal(extracted);
                  setBisectHistory([]);
                }
              }}
              className={`rounded-xl border bg-[#161B22] transition ${
                dragSide === side ? "border-emerald-400" : "border-[#30363D]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 border-b border-[#30363D] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <FolderOpen
                    className={`h-4 w-4 ${
                      isBefore ? "text-sky-400" : "text-emerald-400"
                    }`}
                  />
                  <span className="text-xs font-semibold text-[#E6EDF3]">
                    {isBefore ? t.beforeTitle : t.afterTitle}
                  </span>
                  {count > 0 && (
                    <span className="rounded bg-[#0D1117] px-1.5 py-0.5 font-mono text-[11px] text-emerald-300">
                      {count}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="rounded-md border border-[#30363D] bg-[#0D1117] px-2 py-1 font-mono text-[11px] text-[#C9D1D9] hover:border-emerald-500/50 cursor-pointer"
                >
                  {t.selectFiles}
                </button>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  accept=".jar,.log,.txt"
                  className="hidden"
                  onChange={async (e) => {
                    if (e.target.files?.length) {
                      const extracted = await collectFromFileInput(e.target.files);
                      if (extracted) {
                        setVal(extracted);
                        setBisectHistory([]);
                      }
                    }
                  }}
                />
              </div>

              <div className="p-3">
                <textarea
                  value={val}
                  onChange={(e) => {
                    setVal(e.target.value);
                    setBisectHistory([]);
                  }}
                  rows={6}
                  spellCheck={false}
                  placeholder={t.dropHint}
                  className="w-full resize-y rounded-lg border border-[#30363D] bg-[#0D1117] p-2.5 font-mono text-xs text-[#E6EDF3] placeholder:text-[#8B949E]/60 focus:border-emerald-500/70 focus:outline-none"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Diff Summary & Results */}
      {diff && (
        <div className="space-y-4">
          {/* Stats & Filter Row */}
          <div data-tour="diff-summary" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#30363D] bg-[#161B22] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                +{diff.added.length} {t.added}
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-sky-500/15 px-2 py-0.5 text-sky-300">
                ↑{diff.updated.length} {t.updated}
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-[#F85149]/15 px-2 py-0.5 text-[#FF7B72]">
                -{diff.removed.length} {t.removed}
              </span>
              <span className="rounded bg-[#0D1117] px-2 py-0.5 text-[#8B949E]">
                {diff.unchangedCount} {t.unchanged}
              </span>
              {diff.renderRiskCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-amber-300">
                  <Eye className="h-3 w-3" />
                  {diff.renderRiskCount} {t.renderRisks}
                </span>
              )}
            </div>

            <div className="inline-flex rounded-md border border-[#30363D] bg-[#0D1117] p-0.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setFilterMode("all")}
                className={`rounded px-2 py-1 cursor-pointer ${
                  filterMode === "all"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "text-[#8B949E]"
                }`}
              >
                {t.filterAll}
              </button>
              <button
                type="button"
                onClick={() => setFilterMode("render")}
                className={`rounded px-2 py-1 cursor-pointer ${
                  filterMode === "render"
                    ? "bg-amber-500/20 text-amber-300"
                    : "text-[#8B949E]"
                }`}
              >
                {t.filterRender}
              </button>
            </div>
          </div>

          {/* 3-Column Diff Breakdown */}
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Added */}
            <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-bold text-emerald-400">
                  + {t.added} ({visibleAdded.length})
                </h3>
                {visibleAdded.length > 0 && (
                  <CopyButton
                    text={visibleAdded.map((m) => m.rawName).join("\n")}
                    label={t.copyList}
                    size="xs"
                    variant="ghost"
                  />
                )}
              </div>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {visibleAdded.map((mod) => (
                  <div
                    key={mod.key}
                    className={`rounded-lg border px-2.5 py-2 text-xs ${
                      mod.risk === "render"
                        ? "border-amber-500/40 bg-amber-500/10"
                        : "border-[#30363D] bg-[#0D1117]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate font-mono font-semibold text-[#E6EDF3]">
                        {mod.displayName}
                      </span>
                      {mod.risk === "render" && (
                        <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                          {t.renderTag}
                        </span>
                      )}
                      {mod.risk === "engine" && (
                        <span className="shrink-0 rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                          {t.engineTag}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-[#8B949E]">
                      {mod.rawName}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Updated */}
            <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-2.5">
              <h3 className="font-mono text-xs font-bold text-sky-400">
                ↑ {t.updated} ({visibleUpdated.length})
              </h3>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {visibleUpdated.map((mod) => (
                  <div
                    key={mod.key}
                    className={`rounded-lg border px-2.5 py-2 text-xs ${
                      mod.risk === "render"
                        ? "border-amber-500/40 bg-amber-500/10"
                        : "border-[#30363D] bg-[#0D1117]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate font-mono font-semibold text-[#E6EDF3]">
                        {mod.displayName}
                      </span>
                      {mod.risk === "render" && (
                        <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                          {t.renderTag}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-[#8B949E]">
                      <span className="truncate">{mod.oldVersion}</span>
                      <ArrowRight className="h-2.5 w-2.5 shrink-0 text-sky-400" />
                      <span className="truncate text-sky-300">{mod.newVersion}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Removed */}
            <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-2.5">
              <h3 className="font-mono text-xs font-bold text-[#FF7B72]">
                - {t.removed} ({diff.removed.length})
              </h3>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {diff.removed.map((mod) => (
                  <div
                    key={mod.key}
                    className="rounded-lg border border-[#30363D] bg-[#0D1117] px-2.5 py-2 text-xs"
                  >
                    <div className="truncate font-mono text-[#C9D1D9] line-through opacity-80">
                      {mod.displayName}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-[#8B949E]">
                      {mod.rawName}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Binary Search Helper (Bisect Mode) */}
          <div data-tour="diff-bisect-box" className="rounded-xl border border-emerald-500/30 bg-[#161B22] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Split className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-[#E6EDF3]">
                    {t.bisectTitle}
                  </h3>
                </div>
                <p className="text-xs text-[#8B949E]">{t.bisectDesc}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {diff.renderRiskCount > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      startBisect([
                        ...diff.added.filter((m) => m.risk === "render"),
                        ...diff.updated
                          .filter((m) => m.risk === "render")
                          .map((u) => ({
                            key: u.key,
                            displayName: u.displayName,
                            version: u.newVersion,
                            rawName: u.newRaw,
                            risk: u.risk,
                            riskReason: u.riskReason,
                          })),
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 font-mono text-xs font-semibold text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>{t.startRender}</span>
                  </button>
                )}
                {diff.added.length > 0 && (
                  <button
                    type="button"
                    onClick={() => startBisect(diff.added)}
                    className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2.5 py-1.5 font-mono text-xs font-semibold text-[#0D1117] hover:bg-emerald-400 cursor-pointer"
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    <span>
                      {t.startAdded} ({diff.added.length})
                    </span>
                  </button>
                )}
                {diff.added.length + diff.updated.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      startBisect([
                        ...diff.added,
                        ...diff.updated.map((u) => ({
                          key: u.key,
                          displayName: u.displayName,
                          version: u.newVersion,
                          rawName: u.newRaw,
                          risk: u.risk,
                          riskReason: u.riskReason,
                        })),
                      ])
                    }
                    className="rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1.5 font-mono text-xs text-[#C9D1D9] hover:border-emerald-500/50 cursor-pointer"
                  >
                    {t.startAll} ({diff.added.length + diff.updated.length})
                  </button>
                )}
              </div>
            </div>

            {currentSuspects && (
              <div className="border-t border-[#30363D] pt-4 space-y-4">
                {currentSuspects.length === 1 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/50 bg-emerald-500/10 p-4">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                      <div>
                        <div className="font-mono text-xs text-emerald-300">
                          {t.culpritFound}
                        </div>
                        <div className="font-mono text-base font-bold text-white">
                          {currentSuspects[0].rawName}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CopyButton
                        text={currentSuspects[0].rawName}
                        label={currentSuspects[0].displayName}
                        size="sm"
                        variant="primary"
                      />
                      <button
                        type="button"
                        onClick={() => setBisectHistory([])}
                        className="rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1.5 text-xs text-[#8B949E] hover:text-white cursor-pointer"
                      >
                        {t.reset}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="text-emerald-400">
                        {t.stepOf} {bisectHistory.length} / ~{estSteps} ({currentSuspects.length} suspects left)
                      </span>
                      <div className="flex items-center gap-1.5">
                        {bisectHistory.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setBisectHistory((prev) => prev.slice(0, -1))
                            }
                            className="inline-flex items-center gap-1 rounded border border-[#30363D] bg-[#0D1117] px-2 py-1 text-[#C9D1D9] hover:text-white cursor-pointer"
                          >
                            <Undo2 className="h-3 w-3" />
                            <span>{t.undo}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setBisectHistory([])}
                          className="inline-flex items-center gap-1 rounded border border-[#30363D] bg-[#0D1117] px-2 py-1 text-[#8B949E] hover:text-white cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>{t.reset}</span>
                        </button>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#30363D] bg-[#0D1117]/80 px-3.5 py-2.5 text-xs text-[#C9D1D9] flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span>
                        <strong className="text-emerald-400">1.</strong>{" "}
                        {lang === "zh"
                          ? "把右边（灰色）列表里的 Mod 暂时移出 /mods 放到桌面"
                          : "Move the Right (Gray) mods out of /mods to Desktop"}
                      </span>
                      <span>
                        <strong className="text-emerald-400">2.</strong>{" "}
                        {lang === "zh"
                          ? "启动游戏看问题还在不在"
                          : "Launch Minecraft & check if the bug happens"}
                      </span>
                      <span>
                        <strong className="text-emerald-400">3.</strong>{" "}
                        {lang === "zh"
                          ? "回来点下面对应按钮"
                          : "Click the matching button below"}
                      </span>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-lg border border-emerald-500/30 bg-[#0D1117] p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-emerald-300">
                            {t.testHalf} ({activeHalf.length})
                          </span>
                          <CopyButton
                            text={activeHalf.map((m) => m.rawName).join("\n")}
                            label={t.copyList}
                            size="xs"
                            variant="ghost"
                          />
                        </div>
                        <ul className="space-y-1 max-h-40 overflow-y-auto font-mono text-xs text-[#E6EDF3]">
                          {activeHalf.map((m) => (
                            <li key={m.key} className="truncate">
                              • {m.rawName}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-[#30363D] bg-[#0D1117] p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-[#8B949E]">
                            {t.holdOutHalf} ({holdOutHalf.length})
                          </span>
                          <CopyButton
                            text={holdOutHalf.map((m) => m.rawName).join("\n")}
                            label={t.copyList}
                            size="xs"
                            variant="ghost"
                          />
                        </div>
                        <ul className="space-y-1 max-h-40 overflow-y-auto font-mono text-xs text-[#8B949E]">
                          {holdOutHalf.map((m) => (
                            <li key={m.key} className="truncate">
                              • {m.rawName}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div data-tour="diff-bisect-buttons" className="grid gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => handleBisectChoice(true)}
                        className="rounded-lg border border-[#F85149]/40 bg-[#F85149]/15 px-4 py-2.5 text-xs font-semibold text-[#FF7B72] hover:bg-[#F85149]/25 transition cursor-pointer"
                      >
                        {t.bugStillHere}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBisectChoice(false)}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
                      >
                        {t.bugGone}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
