"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  ExternalLink,
  FolderOpen,
  Loader2,
  Package,
  Search,
} from "lucide-react";
import {
  ModLoaderTarget,
  ParsedWorldInfo,
  parseLevelDatBuffer,
} from "@/lib/world/nbtParser";
import {
  formatBytes,
  formatDownloads,
  getExactModDownload,
  ModrinthFileDownload,
  ModrinthModHit,
  ModSortOption,
  searchCompatibleMods,
} from "@/lib/world/modrinth";
import { useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";
import { PrivacyBadge } from "./PrivacyBadge";
import { InteractiveCursorTour, TourStep } from "./InteractiveCursorTour";
import { BatchModUpdaterPanel } from "./BatchModUpdaterPanel";

const PAGE_SIZE = 24;
const MOD_CATEGORIES: { id: string; en: string; zh: string }[] = [
  { id: "all", en: "All", zh: "全部" },
  { id: "optimization", en: "Optimization", zh: "性能优化" },
  { id: "worldgen", en: "Worldgen", zh: "地形世界" },
  { id: "technology", en: "Tech", zh: "科技" },
  { id: "magic", en: "Magic", zh: "魔法" },
  { id: "decoration", en: "Decor", zh: "装饰" },
  { id: "adventure", en: "Adventure", zh: "冒险" },
  { id: "utility", en: "Utility", zh: "实用" },
];
const QUICK_VERSIONS = ["26.4", "1.21.4", "1.21.1", "1.20.1", "1.19.2", "1.18.2"];

const DEMO_WORLDS: ParsedWorldInfo[] = [
  {
    levelName: "Survival SMP 1.21.4",
    mcVersion: "1.21.4",
    dataVersion: 4189,
    serverBrands: ["fabric"],
    detectedLoader: "fabric",
    isVanillaWorld: false,
    datapackCount: 2,
  },
  {
    levelName: "Create Factory World",
    mcVersion: "1.20.1",
    dataVersion: 3465,
    serverBrands: ["forge"],
    detectedLoader: "forge",
    isVanillaWorld: false,
    datapackCount: 4,
  },
];

async function findLevelDatInEntry(entry: FileSystemEntry): Promise<File | null> {
  if (entry.isFile && entry.name.toLowerCase() === "level.dat") {
    return new Promise((resolve) =>
      (entry as FileSystemFileEntry).file(resolve, () => resolve(null))
    );
  }
  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const entries = await new Promise<FileSystemEntry[]>((resolve) =>
      reader.readEntries(resolve, () => resolve([]))
    );
    for (const child of entries) {
      if (child.isFile && child.name.toLowerCase() === "level.dat") {
        return new Promise((resolve) =>
          (child as FileSystemFileEntry).file(resolve, () => resolve(null))
        );
      }
    }
  }
  return null;
}

export function WorldModFinderWidget() {
  const { lang } = useLang();
  const t = getUiBundle(lang).modFinder;

  const [subMode, setSubMode] = useState<"search" | "update">("search");
  const [worldInfo, setWorldInfo] = useState<ParsedWorldInfo | null>(null);
  const [mcVersion, setMcVersion] = useState<string>("1.21.4");
  const [loader, setLoader] = useState<ModLoaderTarget>("fabric");
  const [isDragging, setIsDragging] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState<ModSortOption>("downloads");
  const [mods, setMods] = useState<ModrinthModHit[]>([]);
  const [totalHits, setTotalHits] = useState(0);
  const [searching, setSearching] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [downloadsMap, setDownloadsMap] = useState<
    Record<string, ModrinthFileDownload | "none">
  >({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const runSearch = useCallback(
    async (
      q: string,
      ver: string,
      ldr: ModLoaderTarget,
      cat: string,
      srt: ModSortOption,
      appendOffset = 0
    ) => {
      if (appendOffset > 0) setLoadingMore(true);
      else setSearching(true);
      setSearchError(null);
      try {
        const res = await searchCompatibleMods({
          query: q,
          mcVersion: ver,
          loader: ldr,
          category: cat,
          sort: q.trim() && srt === "downloads" ? "relevance" : srt,
          limit: PAGE_SIZE,
          offset: appendOffset,
        });
        if (appendOffset > 0) {
          setMods((prev) => {
            const seen = new Set(prev.map((m) => m.project_id));
            return [
              ...prev,
              ...res.hits.filter((h) => !seen.has(h.project_id)),
            ];
          });
        } else {
          setMods(res.hits);
        }
        setTotalHits(res.totalHits);
      } catch {
        setSearchError(t.apiError);
      } finally {
        setSearching(false);
        setLoadingMore(false);
      }
    },
    [t.apiError]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDownloadsMap({});
      void runSearch(query, mcVersion, loader, category, sortBy, 0);
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mcVersion, loader, category, sortBy]);

  async function processLevelDatFile(file: File) {
    setParseError(null);
    try {
      const buf = await file.arrayBuffer();
      const parsed = await parseLevelDatBuffer(buf);
      setWorldInfo(parsed);
      setMcVersion(parsed.mcVersion);
      setLoader(parsed.detectedLoader);
    } catch {
      setParseError(t.invalidFile);
    }
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    setParseError(null);

    const items = e.dataTransfer.items;
    if (items && items.length > 0) {
      for (let i = 0; i < items.length; i++) {
        const entry = items[i].webkitGetAsEntry?.();
        if (entry) {
          const found = await findLevelDatInEntry(entry);
          if (found) {
            await processLevelDatFile(found);
            return;
          }
        }
      }
    }

    const file = e.dataTransfer.files?.[0];
    if (file) await processLevelDatFile(file);
  }

  async function handleResolveDownload(projectId: string) {
    setResolvingId(projectId);
    try {
      const dl = await getExactModDownload({ projectId, mcVersion, loader });
      setDownloadsMap((prev) => ({ ...prev, [projectId]: dl || "none" }));
    } catch {
      setDownloadsMap((prev) => ({ ...prev, [projectId]: "none" }));
    } finally {
      setResolvingId(null);
    }
  }

  const isZh = lang === "zh" || lang === "zh-TW";
  const modsTourSteps: TourStep[] = [
    {
      target: "mods-drop",
      text: isZh
        ? "拖入世界文件夹或 level.dat，自动读取版本"
        : "Drop your world folder or level.dat to read its version",
    },
    {
      target: "mods-filter",
      text: isZh
        ? "版本与加载器已锁定，在此搜索兼容 Mod"
        : "Version and loader are locked — search Modrinth here",
    },
    {
      target: "mods-results",
      text: isZh
        ? "点击「获取 .jar」下载，前置库会自动列出"
        : "Click Get .jar to download; required dependencies show below",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Sub-mode switch: Search Mods vs Batch Check /mods Updates */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[#30363D] bg-[#161B22] p-0.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setSubMode("search")}
            className={`rounded-md px-3 py-1.5 transition cursor-pointer ${
              subMode === "search"
                ? "bg-emerald-500/20 text-emerald-300 font-semibold"
                : "text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            {isZh ? "搜同版本 Mod" : "Search Mods"}
          </button>
          <button
            type="button"
            onClick={() => setSubMode("update")}
            className={`rounded-md px-3 py-1.5 transition cursor-pointer ${
              subMode === "update"
                ? "bg-emerald-500/20 text-emerald-300 font-semibold"
                : "text-[#8B949E] hover:text-[#E6EDF3]"
            }`}
          >
            {isZh ? "批量查 /mods 更新" : "Check /mods Updates"}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <PrivacyBadge />
          {subMode === "search" && (
            <InteractiveCursorTour
              steps={modsTourSteps}
              buttonLabel={isZh ? "使用教程" : "Guide"}
            />
          )}
        </div>
      </div>

      {subMode === "update" ? (
        <BatchModUpdaterPanel
          mcVersion={mcVersion}
          setMcVersion={setMcVersion}
          loader={loader}
          setLoader={setLoader}
        />
      ) : (
        <>
          <div
            data-tour="mods-drop"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col gap-3 rounded-xl border border-dashed px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between transition ${
          isDragging
            ? "border-emerald-400 bg-emerald-500/10"
            : "border-[#30363D] bg-[#161B22]"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <FolderOpen className="h-4 w-4 text-emerald-400 shrink-0" />
          <span className="text-[#E6EDF3]">
            {worldInfo ? (
              <>
                <strong className="text-emerald-300">{worldInfo.levelName}</strong>{" "}
                <span className="font-mono text-xs text-[#8B949E]">
                  (MC {worldInfo.mcVersion} · {worldInfo.serverBrands.join("/")})
                </span>
              </>
            ) : (
              t.dropHint
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-[#0D1117] hover:bg-emerald-400 transition cursor-pointer"
          >
            {t.selectBtn}
          </button>
          {DEMO_WORLDS.map((demo, idx) => (
            <button
              key={demo.levelName}
              type="button"
              onClick={() => {
                setParseError(null);
                setWorldInfo(demo);
                setMcVersion(demo.mcVersion);
                setLoader(demo.detectedLoader);
              }}
              className="rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1.5 text-xs text-[#C9D1D9] hover:border-emerald-500/50 transition cursor-pointer"
            >
              {t.demoLabels[idx]}
            </button>
          ))}
          <input
            ref={fileInputRef}
            type="file"
            accept=".dat"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) processLevelDatFile(file);
            }}
          />
        </div>
      </div>

      {parseError && (
        <div className="rounded-lg border border-[#F85149]/40 bg-[#F85149]/10 px-3 py-2 text-xs text-[#FF7B72]">
          {parseError}
        </div>
      )}

      <div data-tour="mods-filter" className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-3 flex gap-1.5">
            <input
              type="text"
              value={mcVersion}
              onChange={(e) => setMcVersion(e.target.value.trim())}
              aria-label="Minecraft Version"
              className="w-24 rounded-lg border border-[#30363D] bg-[#0D1117] px-2.5 py-2 font-mono text-xs text-emerald-300 focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={QUICK_VERSIONS.includes(mcVersion) ? mcVersion : ""}
              onChange={(e) => {
                if (e.target.value) setMcVersion(e.target.value);
              }}
              className="flex-1 rounded-lg border border-[#30363D] bg-[#0D1117] px-2 py-2 font-mono text-xs text-[#E6EDF3]"
            >
              <option value="">{t.ver}</option>
              {QUICK_VERSIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 grid grid-cols-3 gap-1">
            {(["fabric", "neoforge", "forge"] as ModLoaderTarget[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLoader(l)}
                className={`rounded-lg border py-2 font-mono text-xs capitalize transition cursor-pointer ${
                  loader === l
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                    : "border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3]"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query, mcVersion, loader, category, sortBy, 0);
            }}
            className="md:col-span-5 flex gap-1.5"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B949E]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] pl-8 pr-3 py-2 text-xs text-[#E6EDF3] placeholder:text-[#8B949E]/60 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-[#0D1117] hover:bg-emerald-400 transition cursor-pointer"
            >
              {t.searchBtn}
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {MOD_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`rounded border px-2 py-0.5 font-mono text-[11px] transition cursor-pointer ${
                  category === c.id
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                    : "border-[#30363D] bg-[#0D1117] text-[#C9D1D9] hover:border-emerald-500/50"
                }`}
              >
                {isZh ? c.zh : c.en}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Sort mods"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ModSortOption)}
              className="rounded border border-[#30363D] bg-[#0D1117] px-2 py-0.5 font-mono text-[11px] text-[#E6EDF3]"
            >
              <option value="downloads">{isZh ? "最多下载" : "Most Downloads"}</option>
              <option value="updated">{isZh ? "最近更新" : "Recently Updated"}</option>
              <option value="newest">{isZh ? "最新发布" : "Newest"}</option>
            </select>
            <span className="font-mono text-[11px] text-[#8B949E]">
              {mods.length} / {totalHits.toLocaleString()} {t.compatible}
            </span>
          </div>
        </div>
      </div>

      {searchError && (
        <div className="rounded-lg border border-[#F85149]/40 bg-[#F85149]/10 p-3 text-xs text-[#FF7B72]">
          {searchError}
        </div>
      )}

      {searching ? (
        <div className="flex items-center justify-center rounded-xl border border-[#30363D] bg-[#161B22] py-12 text-xs text-[#8B949E]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-400" />
          <span>{t.searching}</span>
        </div>
      ) : mods.length === 0 ? (
        <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-8 text-center text-xs text-[#8B949E]">
          {t.noBuilds}
        </div>
      ) : (
        <div data-tour="mods-results" className="grid gap-3 md:grid-cols-2">
          {mods.map((mod) => {
            const dl = downloadsMap[mod.project_id];
            const isResolving = resolvingId === mod.project_id;
            const isClientOnly =
              mod.client_side === "required" && mod.server_side === "unsupported";

            return (
              <div
                key={mod.project_id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#30363D] bg-[#161B22] p-3.5"
              >
                <div className="flex items-start gap-3">
                  {mod.icon_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mod.icon_url}
                      alt={mod.title}
                      className="h-10 w-10 rounded-lg border border-[#30363D] bg-[#0D1117] object-cover shrink-0"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#30363D] bg-[#0D1117] text-[#8B949E] shrink-0">
                      <Package className="h-4 w-4" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-sm font-bold text-[#E6EDF3]">
                        {mod.title}
                      </h3>
                      <span className="shrink-0 font-mono text-[11px] text-[#8B949E]">
                        ↓ {formatDownloads(mod.downloads)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#8B949E] line-clamp-1">
                      {mod.description}
                    </p>
                    {isClientOnly && (
                      <span className="mt-1 inline-block rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                        {t.clientOnly}
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t border-[#30363D]/60 pt-2.5 space-y-2">
                  {!dl ? (
                    <div className="flex items-center justify-between">
                      <a
                        href={`https://modrinth.com/mod/${mod.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#8B949E] hover:text-emerald-400"
                      >
                        <span>Modrinth</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        disabled={isResolving}
                        onClick={() => handleResolveDownload(mod.project_id)}
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-300 hover:bg-emerald-500 hover:text-[#0D1117] transition cursor-pointer"
                      >
                        {isResolving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        <span>{t.getJar}</span>
                      </button>
                    </div>
                  ) : dl === "none" ? (
                    <span className="text-xs text-amber-300">{t.noFile}</span>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-[11px] text-emerald-300">
                          {dl.filename} ({formatBytes(dl.sizeBytes)})
                        </span>
                        <a
                          href={dl.url}
                          download={dl.filename}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-500 px-2.5 py-1 font-mono text-xs font-semibold text-[#0D1117] hover:bg-emerald-400"
                        >
                          <Download className="h-3 w-3" />
                          <span>{t.download}</span>
                        </a>
                      </div>

                      {dl.requiredDependencies.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/5 px-2.5 py-1.5">
                          <AlertTriangle className="h-3 w-3 text-amber-400 shrink-0" />
                          <span className="font-mono text-[10px] text-amber-300">
                            {t.needs}
                          </span>
                          {dl.requiredDependencies.map((dep) =>
                            dep.downloadUrl ? (
                              <a
                                key={dep.projectId}
                                href={dep.downloadUrl}
                                download={dep.filename || undefined}
                                className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-[#0D1117] px-1.5 py-0.5 font-mono text-[10px] text-amber-200 hover:text-emerald-300"
                              >
                                <Download className="h-2.5 w-2.5" />
                                <span>{dep.title}</span>
                              </a>
                            ) : (
                              <a
                                key={dep.projectId}
                                href={`https://modrinth.com/mod/${dep.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-[10px] text-amber-200 underline"
                              >
                                {dep.title}
                              </a>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!searching && mods.length > 0 && mods.length < totalHits && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() =>
              runSearch(query, mcVersion, loader, category, sortBy, mods.length)
            }
            className="inline-flex items-center gap-2 rounded-lg border border-[#30363D] bg-[#161B22] px-5 py-2 font-mono text-xs text-[#E6EDF3] hover:border-emerald-500/50 hover:text-emerald-300 transition cursor-pointer disabled:opacity-50"
          >
            {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" />}
            <span>
              {loadingMore
                ? isZh
                  ? "加载中..."
                  : "Loading..."
                : isZh
                ? `加载更多（已显示 ${mods.length} / ${totalHits.toLocaleString()}）`
                : `Load More (${mods.length} / ${totalHits.toLocaleString()})`}
            </span>
          </button>
        </div>
      )}
        </>
      )}
    </div>
  );
}
