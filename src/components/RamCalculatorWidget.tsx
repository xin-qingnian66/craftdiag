"use client";

import { useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  calculateServerRam,
  GcEngine,
  generateStartupFlags,
  McVersionOption,
  ServerCore,
} from "@/lib/ram/calculator";
import { CopyButton } from "./CopyButton";
import { AffiliateBanner } from "./AffiliateBanner";
import { InteractiveCursorTour, TourStep } from "./InteractiveCursorTour";
import { useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";

const MC_VERSIONS: { value: McVersionOption; label: string }[] = [
  { value: "26.4", label: "26.4 (Java 25)" },
  { value: "1.21.4", label: "1.21.x (Java 21)" },
  { value: "1.20.1", label: "1.20.1" },
  { value: "1.19.4", label: "1.19.x" },
  { value: "1.16.5", label: "1.16.5" },
];

const SERVER_CORES: ServerCore[] = [
  "vanilla",
  "paper",
  "fabric",
  "neoforge",
  "heavy-modpack",
];

export function RamCalculatorWidget() {
  const { lang } = useLang();
  const t = getUiBundle(lang).calculator;

  const [mcVersion, setMcVersion] = useState<McVersionOption>("26.4");
  const [serverCore, setServerCore] = useState<ServerCore>("neoforge");
  const [players, setPlayers] = useState(8);
  const [modsOrPlugins, setModsOrPlugins] = useState(120);
  const [highViewDistance, setHighViewDistance] = useState(false);
  const [preGeneratedWorld, setPreGeneratedWorld] = useState(false);
  const [heavyRedstone, setHeavyRedstone] = useState(false);
  const [gcOverride, setGcOverride] = useState<GcEngine | null>(null);
  const [containerOverhead, setContainerOverhead] = useState(true);

  const calc = useMemo(
    () =>
      calculateServerRam({
        mcVersion,
        serverCore,
        players,
        modsOrPlugins: serverCore === "vanilla" ? 0 : modsOrPlugins,
        highViewDistance,
        preGeneratedWorld,
        heavyRedstone,
      }),
    [
      mcVersion,
      serverCore,
      players,
      modsOrPlugins,
      highViewDistance,
      preGeneratedWorld,
      heavyRedstone,
    ]
  );

  const activeGc: GcEngine = gcOverride || calc.recommendedGc;

  const flags = useMemo(
    () =>
      generateStartupFlags({
        allocatedRamGb: calc.recommendedRamGb,
        gcType: activeGc,
        javaVersion: calc.recommendedJava,
        includeContainerOverhead: containerOverhead,
      }),
    [calc.recommendedRamGb, activeGc, calc.recommendedJava, containerOverhead]
  );

  const addonUnit = t.cores[serverCore].unit;

  const isZh = lang === "zh" || lang === "zh-TW";
  const ramTourSteps: TourStep[] = [
    {
      target: "ram-controls",
      text: isZh
        ? "选择 MC 版本、服务端核心、在线人数和 Mod 数量"
        : "Select MC version, server core, players, and mod count",
    },
    {
      target: "ram-result",
      text: isZh
        ? "显示推荐分配的运行内存（服务器套餐或 -Xmx）"
        : "Shows recommended server or -Xmx RAM",
    },
    {
      target: "ram-flags",
      text: isZh
        ? "点击复制 Aikar 或 ZGC 启动参数"
        : "Copy Aikar's Flags or ZGC startup command",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <InteractiveCursorTour
          steps={ramTourSteps}
          buttonLabel={isZh ? "使用教程" : "Guide"}
        />
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <div data-tour="ram-controls" className="lg:col-span-7 space-y-5 rounded-xl border border-[#30363D] bg-[#161B22] p-5">
          <div className="space-y-2">
            <label className="block font-mono text-xs text-[#8B949E]">
              {t.mcVersion}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {MC_VERSIONS.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  onClick={() => setMcVersion(v.value)}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    mcVersion === v.value
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                      : "border-[#30363D] bg-[#0D1117] text-[#C9D1D9]"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-xs text-[#8B949E]">
              {t.serverCore}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SERVER_CORES.map((coreId) => (
                <button
                  key={coreId}
                  type="button"
                  onClick={() => {
                    setServerCore(coreId);
                    if (coreId === "heavy-modpack" && modsOrPlugins < 200)
                      setModsOrPlugins(250);
                    else if (coreId === "paper" && modsOrPlugins > 80)
                      setModsOrPlugins(30);
                  }}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    serverCore === coreId
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                      : "border-[#30363D] bg-[#0D1117] text-[#C9D1D9]"
                  }`}
                >
                  {t.cores[coreId].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-[#8B949E]">{t.players}</span>
              <span className="font-bold text-emerald-400">
                {players} {t.playersUnit}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={60}
              value={players}
              onChange={(e) => setPlayers(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          {serverCore !== "vanilla" && (
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-xs">
                <span className="text-[#8B949E]">{addonUnit}</span>
                <span className="font-bold text-violet-300">
                  {modsOrPlugins}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={serverCore === "paper" ? 120 : 400}
                step={5}
                value={modsOrPlugins}
                onChange={(e) => setModsOrPlugins(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {[
              {
                checked: highViewDistance,
                toggle: () => setHighViewDistance((v) => !v),
                label: t.highView,
              },
              {
                checked: preGeneratedWorld,
                toggle: () => setPreGeneratedWorld((v) => !v),
                label: t.preGen,
              },
              {
                checked: heavyRedstone,
                toggle: () => setHeavyRedstone((v) => !v),
                label: t.redstone,
              },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={opt.toggle}
                className={`rounded-md border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                  opt.checked
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                    : "border-[#30363D] bg-[#0D1117] text-[#8B949E]"
                }`}
              >
                {opt.checked ? "✓ " : "+ "}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div data-tour="ram-result" className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-[#30363D] bg-[#161B22] p-5">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#30363D] bg-[#0D1117] p-3.5">
                <div className="font-mono text-[11px] text-[#8B949E]">
                  {t.minBoot}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#E6EDF3]">
                  {calc.minRamGb} GB
                </div>
              </div>

              <div className="rounded-lg border border-emerald-500/50 bg-emerald-500/10 p-3.5">
                <div className="font-mono text-[11px] text-emerald-300">
                  {t.sweetSpot}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-emerald-400">
                  {calc.recommendedRamGb} GB
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#0D1117]">
                {calc.breakdown.map((item) => (
                  <div
                    key={item.label}
                    style={{
                      width: `${Math.max(
                        6,
                        Math.round((item.mb / calc.rawTotalMb) * 100)
                      )}%`,
                    }}
                    className={`${item.colorClass} h-full`}
                  />
                ))}
              </div>
              <ul className="space-y-1.5 text-xs">
                {calc.breakdown.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between text-[#C9D1D9]"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-sm ${item.colorClass}`}
                      />
                      {item.label}
                    </span>
                    <span className="font-mono text-[#8B949E]">
                      {(item.mb / 1024).toFixed(1)} GB
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {calc.warnings.map((w, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5 text-xs text-amber-200"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AffiliateBanner
        variant="calculator"
        recommendedRamGb={calc.recommendedRamGb}
        mcVersion={mcVersion}
      />

      <div data-tour="ram-flags" className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-md border border-[#30363D] bg-[#0D1117] p-0.5 font-mono text-xs">
            <button
              type="button"
              onClick={() => setGcOverride("aikar")}
              className={`rounded px-2.5 py-1 cursor-pointer ${
                activeGc === "aikar"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-[#8B949E]"
              }`}
            >
              Aikar (G1GC)
            </button>
            <button
              type="button"
              onClick={() => setGcOverride("zgc")}
              className={`rounded px-2.5 py-1 cursor-pointer ${
                activeGc === "zgc"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-[#8B949E]"
              }`}
            >
              ZGC (16GB+)
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-[#8B949E] cursor-pointer">
              <input
                type="checkbox"
                checked={containerOverhead}
                onChange={(e) => setContainerOverhead(e.target.checked)}
                className="accent-emerald-500"
              />
              <span>
                {t.headroom} (-Xmx{flags.xmxMb}M)
              </span>
            </label>
            <CopyButton
              text={flags.command}
              label={t.copyFlags}
              copiedLabel={t.copiedFlags}
              size="xs"
              variant="primary"
            />
          </div>
        </div>

        <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-[#30363D] bg-[#0D1117] p-3 font-mono text-xs text-emerald-200/90">
          {flags.command}
        </pre>
      </div>
    </div>
  );
}
