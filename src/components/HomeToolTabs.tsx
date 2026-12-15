"use client";

import { useState } from "react";
import { Cpu, GitCompare, Package, Terminal } from "lucide-react";
import { CrashAnalyzerWidget } from "./CrashAnalyzerWidget";
import { ModDiffWidget } from "./ModDiffWidget";
import { RamCalculatorWidget } from "./RamCalculatorWidget";
import { WorldModFinderWidget } from "./WorldModFinderWidget";
import { InteractiveCursorTour, TourStep } from "./InteractiveCursorTour";
import { useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";

export function HomeToolTabs() {
  const [activeTab, setActiveTab] = useState<"crash" | "diff" | "mods" | "ram">(
    "crash"
  );
  const { lang } = useLang();
  const isZh = lang === "zh" || lang === "zh-TW";
  const t = getUiBundle(lang).home;

  const fullSiteTourSteps: TourStep[] = [
    {
      target: "tab-crash",
      text: isZh
        ? "1. 日志分析：拖入崩溃报告、latest.log 或 debug.log"
        : "1. Log Analyzer: drop crash-report.txt, latest.log, or debug.log",
      onEnter: () => setActiveTab("crash"),
    },
    {
      target: "crash-drop",
      text: isZh
        ? "拖文件或粘贴日志，本地过滤报错、渲染警告并生成去隐私摘要"
        : "Drop or paste logs here to pinpoint culprits & render warnings locally",
      onEnter: () => setActiveTab("crash"),
    },
    {
      target: "tab-diff",
      text: isZh
        ? "2. Mod 对比：对比增删的 Mod，支持对半排查定位问题 Mod"
        : "2. Mod Diff: compare mod changes & run a 50/50 split test",
      onEnter: () => setActiveTab("diff"),
    },
    {
      target: "diff-after",
      text: isZh
        ? "左右拖入新旧 /mods 文件夹或日志（没有旧备份只拖右边即可）"
        : "Drop before/after /mods folders or logs (or only current mods on the right)",
      onEnter: () => setActiveTab("diff"),
    },
    {
      target: "tab-mods",
      text: isZh
        ? "3. 存档下 Mod：拖入世界文件夹或 level.dat 自动下载同版本 .jar"
        : "3. Mod Finder: drop a world folder or level.dat to get exact .jar builds",
      onEnter: () => setActiveTab("mods"),
    },
    {
      target: "mods-drop",
      text: isZh
        ? "拖入存档自动锁死版本号和加载器，直接搜 Modrinth 下载并标出前置"
        : "Auto-locks MC version & loader locally, pulling compatible builds & dependencies",
      onEnter: () => setActiveTab("mods"),
    },
    {
      target: "tab-ram",
      text: isZh
        ? "4. 内存计算：估算开服内存并一键复制 Aikar / ZGC 启动参数"
        : "4. RAM & Flags: estimate server RAM and copy Aikar / ZGC flags",
      onEnter: () => setActiveTab("ram"),
    },
    {
      target: "ram-flags",
      text: isZh
        ? "根据人数与 Mod 数自动算出内存并生成防杀进程启动命令"
        : "Generates optimized startup flags with container headroom reserved",
      onEnter: () => setActiveTab("ram"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-[#30363D] bg-[#161B22] p-1">
          <button
            type="button"
            data-tour="tab-crash"
            onClick={() => setActiveTab("crash")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === "crash"
                ? "bg-emerald-500 text-[#0D1117]"
                : "text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            <Terminal className="h-3.5 w-3.5 shrink-0" />
            <span>{t.tabCrash}</span>
          </button>

          <button
            type="button"
            data-tour="tab-diff"
            onClick={() => setActiveTab("diff")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === "diff"
                ? "bg-emerald-500 text-[#0D1117]"
                : "text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5 shrink-0" />
            <span>{t.tabDiff}</span>
          </button>

          <button
            type="button"
            data-tour="tab-mods"
            onClick={() => setActiveTab("mods")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === "mods"
                ? "bg-emerald-500 text-[#0D1117]"
                : "text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            <Package className="h-3.5 w-3.5 shrink-0" />
            <span>{t.tabMods}</span>
          </button>

          <button
            type="button"
            data-tour="tab-ram"
            onClick={() => setActiveTab("ram")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === "ram"
                ? "bg-emerald-500 text-[#0D1117]"
                : "text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            <Cpu className="h-3.5 w-3.5 shrink-0" />
            <span>{t.tabRam}</span>
          </button>
        </div>

        <InteractiveCursorTour
          steps={fullSiteTourSteps}
          buttonLabel={isZh ? "全站教程" : "Full Tour"}
        />
      </div>

      {activeTab === "crash" && <CrashAnalyzerWidget />}
      {activeTab === "diff" && <ModDiffWidget />}
      {activeTab === "mods" && <WorldModFinderWidget />}
      {activeTab === "ram" && <RamCalculatorWidget />}
    </div>
  );
}
