"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronRight, MousePointer2, Play, Pause, X } from "lucide-react";
import { useLang } from "./LanguageProvider";

export interface TourStep {
  target: string; // matches [data-tour="..."]
  text: string;
  onEnter?: () => void;
}

interface InteractiveCursorTourProps {
  steps: TourStep[];
  buttonLabel: string;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function InteractiveCursorTour({
  steps,
  buttonLabel,
}: InteractiveCursorTourProps) {
  const { lang } = useLang();
  const isZh = lang === "zh" || lang === "zh-TW";

  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [rect, setRect] = useState<RectBox | null>(null);
  const [clicking, setClicking] = useState(false);

  const currentStep = active ? steps[stepIndex] : null;

  const measureTarget = useCallback(() => {
    if (!currentStep) return false;
    const el = document.querySelector(
      `[data-tour="${currentStep.target}"]`
    ) as HTMLElement | null;
    if (!el) return false;

    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    setRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
    });
    return true;
  }, [currentStep]);

  // Run onEnter hook (e.g. switch tab or load demo) and poll briefly until target mounts
  useEffect(() => {
    if (!active || !currentStep) return;
    currentStep.onEnter?.();

    let attempts = 0;
    const poll = window.setInterval(() => {
      attempts++;
      const found = measureTarget();
      if (found && attempts >= 3) {
        window.clearInterval(poll);
      }
      if (attempts >= 12) {
        window.clearInterval(poll);
      }
    }, 100);

    const resetTimer = window.setTimeout(() => setClicking(false), 0);
    const clickTimer = window.setTimeout(() => setClicking(true), 580);
    const unclickTimer = window.setTimeout(() => setClicking(false), 1100);

    return () => {
      window.clearInterval(poll);
      window.clearTimeout(resetTimer);
      window.clearTimeout(clickTimer);
      window.clearTimeout(unclickTimer);
    };
  }, [active, stepIndex, currentStep, measureTarget]);

  // Keep spotlight aligned on scroll / resize
  useEffect(() => {
    if (!active) return;
    const onScrollOrResize = () => {
      if (!currentStep) return;
      const el = document.querySelector(
        `[data-tour="${currentStep.target}"]`
      ) as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      }
    };
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [active, currentStep]);

  // Auto-advance timer when autoPlay is enabled
  useEffect(() => {
    if (!active || !autoPlay) return;
    const timer = window.setTimeout(() => {
      if (stepIndex < steps.length - 1) {
        setStepIndex((i) => i + 1);
      } else {
        setAutoPlay(false);
      }
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [active, autoPlay, stepIndex, steps.length]);

  // Esc to close
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  function startTour() {
    setStepIndex(0);
    setAutoPlay(true);
    setActive(true);
  }

  function nextStep() {
    if (stepIndex < steps.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      setActive(false);
    }
  }

  const cursorX = rect ? rect.left + Math.min(rect.width * 0.5, 160) : 120;
  const cursorY = rect ? rect.top + Math.min(rect.height * 0.45, 42) : 120;
  const showBelow = rect ? rect.top < 140 : true;
  const tooltipTop = rect
    ? showBelow
      ? Math.min(window.innerHeight - 130, rect.top + rect.height + 14)
      : Math.max(16, rect.top - 102)
    : 120;
  const tooltipLeft = rect
    ? Math.max(16, Math.min(window.innerWidth - 316, rect.left))
    : 24;

  return (
    <>
      <button
        type="button"
        onClick={startTour}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1 font-mono text-xs text-[#C9D1D9] hover:border-emerald-500/50 hover:text-emerald-300 transition cursor-pointer"
      >
        <Play className="h-3 w-3 text-emerald-400" />
        <span>{buttonLabel}</span>
      </button>

      {active && rect && currentStep && (
        <div className="fixed inset-0 z-[100] pointer-events-none">
          <div
            onClick={() => setActive(false)}
            className="pointer-events-auto fixed inset-0 bg-black/45 transition-opacity"
          />

          <div
            style={{
              transform: `translate3d(${rect.left - 6}px, ${rect.top - 6}px, 0)`,
              width: rect.width + 12,
              height: rect.height + 12,
            }}
            className="fixed left-0 top-0 rounded-xl border-2 border-emerald-400 bg-emerald-400/5 shadow-[0_0_0_9999px_rgba(0,0,0,0.45),0_0_24px_rgba(16,185,129,0.45)] transition-all duration-500 ease-out"
          />

          <div
            style={{
              transform: `translate3d(${cursorX}px, ${cursorY}px, 0) scale(${
                clicking ? 0.86 : 1
              })`,
            }}
            className="fixed left-0 top-0 z-[102] transition-transform duration-500 ease-out"
          >
            {clicking && (
              <span className="absolute -left-3 -top-3 h-8 w-8 animate-ping rounded-full bg-emerald-400/60" />
            )}
            <div className="relative drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
              <MousePointer2 className="h-7 w-7 fill-emerald-400 text-[#0D1117] stroke-[2]" />
            </div>
          </div>

          <div
            style={{
              transform: `translate3d(${tooltipLeft}px, ${tooltipTop}px, 0)`,
            }}
            className="pointer-events-auto fixed left-0 top-0 z-[103] w-[300px] rounded-xl border border-emerald-500/50 bg-[#161B22] p-3.5 shadow-2xl transition-transform duration-500 ease-out space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-emerald-400">
              <span>
                {stepIndex + 1} / {steps.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  title={autoPlay ? "Pause" : "Auto-play"}
                  className="rounded p-1 text-[#8B949E] hover:bg-[#0D1117] hover:text-white cursor-pointer"
                >
                  {autoPlay ? (
                    <Pause className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActive(false)}
                  className="rounded p-1 text-[#8B949E] hover:bg-[#0D1117] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm font-medium text-[#E6EDF3] leading-snug">
              {currentStep.text}
            </p>

            <div className="flex items-center justify-end gap-2 pt-0.5">
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 font-mono text-xs font-semibold text-[#0D1117] hover:bg-emerald-400 transition cursor-pointer"
              >
                <span>
                  {stepIndex < steps.length - 1
                    ? isZh
                      ? "下一步"
                      : "Next"
                    : isZh
                    ? "完成"
                    : "Done"}
                </span>
                {stepIndex < steps.length - 1 && (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
