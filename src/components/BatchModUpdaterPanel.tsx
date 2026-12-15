"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderOpen,
  Loader2,
  Package,
  RefreshCw,
} from "lucide-react";
import type { ModLoaderTarget } from "@/lib/world/nbtParser";
import { formatBytes } from "@/lib/world/modrinth";
import {
  CheckedModUpdate,
  checkModUpdatesByHashes,
  computeSha1Hex,
} from "@/lib/world/modUpdater";
import { useLang } from "./LanguageProvider";
import { CopyButton } from "./CopyButton";

const QUICK_VERSIONS = ["26.4", "1.21.4", "1.21.1", "1.20.1", "1.19.2", "1.18.2"];

async function collectJarFilesFromDrop(dt: DataTransfer): Promise<File[]> {
  const collected: File[] = [];

  async function walk(entry: FileSystemEntry) {
    if (entry.isFile && entry.name.toLowerCase().endsWith(".jar")) {
      const f = await new Promise<File | null>((resolve) =>
        (entry as FileSystemFileEntry).file(resolve, () => resolve(null))
      );
      if (f) collected.push(f);
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      let batch: FileSystemEntry[] = [];
      do {
        batch = await new Promise<FileSystemEntry[]>((resolve) =>
          reader.readEntries(resolve, () => resolve([]))
        );
        for (const child of batch) await walk(child);
      } while (batch.length > 0);
    }
  }

  if (dt.items && dt.items.length > 0) {
    for (let i = 0; i < dt.items.length; i++) {
      const entry = dt.items[i].webkitGetAsEntry?.();
      if (entry) await walk(entry);
    }
  }

  if (collected.length > 0) return collected;
  return Array.from(dt.files || []).filter((f) =>
    f.name.toLowerCase().endsWith(".jar")
  );
}

interface BatchModUpdaterPanelProps {
  mcVersion: string;
  setMcVersion: (v: string) => void;
  loader: ModLoaderTarget;
  setLoader: (l: ModLoaderTarget) => void;
}

export function BatchModUpdaterPanel({
  mcVersion,
  setMcVersion,
  loader,
  setLoader,
}: BatchModUpdaterPanelProps) {
  const { lang } = useLang();
  const isZh = lang === "zh" || lang === "zh-TW";

  const [isDragging, setIsDragging] = useState(false);
  const [cachedItems, setCachedItems] = useState<
    { fileName: string; sha1: string }[]
  >([]);
  const [results, setResults] = useState<CheckedModUpdate[]>([]);
  const [loading, setLoading] = useState(false);
  const [onlyUpdates, setOnlyUpdates] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function runCheck(
    items: { fileName: string; sha1: string }[],
    targetVer: string,
    targetLoader: ModLoaderTarget
  ) {
    if (items.length === 0) return;
    setLoading(true);
    setError(null);
    setProgressText(
      isZh
        ? `正在对比 ${items.length} 个 Mod 的最新版本...`
        : `Checking ${items.length} mods on Modrinth...`
    );
    try {
      const checked = await checkModUpdatesByHashes({
        items,
        targetMcVersion: targetVer,
        loader: targetLoader,
      });
      setResults(checked);
    } catch {
      setError(
        isZh
          ? "连接 Modrinth 失败，请重试。"
          : "Modrinth API check failed. Please retry."
      );
    } finally {
      setLoading(false);
      setProgressText("");
    }
  }

  async function processFiles(files: File[]) {
    const jars = files.filter((f) => f.name.toLowerCase().endsWith(".jar"));
    if (jars.length === 0) {
      setError(
        isZh
          ? "未检测到 .jar 文件，请拖入 /mods 文件夹或全选 .jar。"
          : "No .jar files found. Drop your /mods folder or select .jar files."
      );
      return;
    }

    setLoading(true);
    setError(null);
    setProgressText(
      isZh
        ? `正在本地计算 ${jars.length} 个文件的 SHA-1 指纹...`
        : `Computing SHA-1 hashes locally for ${jars.length} files...`
    );

    try {
      const hashed: { fileName: string; sha1: string }[] = [];
      for (const file of jars) {
        const buf = await file.arrayBuffer();
        const sha1 = await computeSha1Hex(buf);
        hashed.push({ fileName: file.name, sha1 });
      }
      setCachedItems(hashed);
      await runCheck(hashed, mcVersion, loader);
    } catch {
      setError(
        isZh ? "读取本地文件失败。" : "Failed to hash local .jar files."
      );
      setLoading(false);
      setProgressText("");
    }
  }

  const updates = results.filter((r) => r.status === "update_available");
  const upToDate = results.filter((r) => r.status === "up_to_date");
  const notPorted = results.filter((r) => r.status === "not_ported");
  const unknown = results.filter((r) => r.status === "unknown");

  return (
    <div className="space-y-4">
      {/* Target Version & Loader Bar */}
      <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-12 items-center">
          <div className="md:col-span-4 flex items-center gap-2">
            <span className="shrink-0 font-mono text-xs text-[#8B949E]">
              {isZh ? "目标版本" : "Target MC"}
            </span>
            <input
              type="text"
              value={mcVersion}
              onChange={(e) => setMcVersion(e.target.value.trim())}
              className="w-20 rounded-lg border border-[#30363D] bg-[#0D1117] px-2.5 py-1.5 font-mono text-xs text-emerald-300 focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={QUICK_VERSIONS.includes(mcVersion) ? mcVersion : ""}
              onChange={(e) => {
                if (e.target.value) setMcVersion(e.target.value);
              }}
              className="flex-1 rounded-lg border border-[#30363D] bg-[#0D1117] px-2 py-1.5 font-mono text-xs text-[#E6EDF3]"
            >
              <option value="">{isZh ? "切换" : "Ver"}</option>
              {QUICK_VERSIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5 grid grid-cols-3 gap-1">
            {(["fabric", "neoforge", "forge"] as ModLoaderTarget[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLoader(l)}
                className={`rounded-lg border py-1.5 font-mono text-xs capitalize transition cursor-pointer ${
                  loader === l
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                    : "border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3]"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="md:col-span-3 flex justify-end">
            {cachedItems.length > 0 && (
              <button
                type="button"
                disabled={loading}
                onClick={() => runCheck(cachedItems, mcVersion, loader)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 font-mono text-xs font-semibold text-[#0D1117] hover:bg-emerald-400 transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{isZh ? "重新检查" : "Re-check"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Drop /mods Folder Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={async (e) => {
            e.preventDefault();
            setIsDragging(false);
            const files = await collectJarFilesFromDrop(e.dataTransfer);
            await processFiles(files);
          }}
          className={`flex flex-col gap-3 rounded-lg border border-dashed px-4 py-4 sm:flex-row sm:items-center sm:justify-between transition ${
            isDragging
              ? "border-emerald-400 bg-emerald-500/10"
              : "border-[#30363D] bg-[#0D1117]"
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs text-[#C9D1D9]">
            <FolderOpen className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              {isZh
                ? "拖入整个 /mods 文件夹（或全选 .jar），本地算 SHA-1 指纹批量查新版 / 跨版本适配"
                : "Drop your /mods folder (or select .jar files) to batch-check updates via local SHA-1"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="shrink-0 rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-[#0D1117] hover:bg-emerald-400 transition cursor-pointer"
          >
            {isZh ? "选择 .jar 文件" : "Select .jar files"}
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".jar"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                void processFiles(Array.from(e.target.files));
              }
            }}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#F85149]/40 bg-[#F85149]/10 px-3 py-2 text-xs text-[#FF7B72]">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center rounded-xl border border-[#30363D] bg-[#161B22] py-10 text-xs text-[#8B949E]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-400" />
          <span>{progressText}</span>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-3">
          {/* Summary Badges */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-emerald-300">
              {updates.length} {isZh ? "个可更新" : "updates"}
            </span>
            <span className="rounded bg-[#161B22] border border-[#30363D] px-2.5 py-1 text-[#C9D1D9]">
              {upToDate.length} {isZh ? "个已是最新" : "up to date"}
            </span>
            {notPorted.length > 0 && (
              <span className="rounded bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-amber-300">
                {notPorted.length}{" "}
                {isZh ? `个暂未适配 MC ${mcVersion}` : `not on MC ${mcVersion}`}
              </span>
            )}
            {unknown.length > 0 && (
              <span className="rounded bg-[#161B22] border border-[#30363D] px-2.5 py-1 text-[#8B949E]">
                {unknown.length}{" "}
                {isZh ? "个 Modrinth 未收录" : "not on Modrinth"}
              </span>
            )}

            {updates.length > 0 && (
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setOnlyUpdates((v) => !v)}
                  className={`rounded border px-2.5 py-1 transition cursor-pointer ${
                    onlyUpdates
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                      : "border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]"
                  }`}
                >
                  {isZh ? "只看可更新" : "Updates Only"}
                </button>
                <CopyButton
                  text={updates
                    .map((u) => u.downloadUrl)
                    .filter(Boolean)
                    .join("\n")}
                  label={isZh ? "复制全部下载链接" : "Copy Update URLs"}
                  copiedLabel={isZh ? "已复制" : "Copied"}
                  size="xs"
                  variant="secondary"
                />
              </div>
            )}
          </div>

          {/* Mod Update List */}
          <div className="space-y-2">
            {(onlyUpdates ? updates : results).map((item) => (
              <div
                key={`${item.fileName}-${item.sha1}`}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                  item.status === "update_available"
                    ? "border-emerald-500/40 bg-[#161B22]"
                    : item.status === "not_ported"
                    ? "border-amber-500/30 bg-[#161B22]"
                    : "border-[#30363D] bg-[#161B22]/60"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {item.iconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.iconUrl}
                      alt={item.projectTitle || item.fileName}
                      className="h-8 w-8 rounded-md border border-[#30363D] bg-[#0D1117] object-cover shrink-0"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#30363D] bg-[#0D1117] text-[#8B949E] shrink-0">
                      <Package className="h-4 w-4" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-xs sm:text-sm font-semibold text-[#E6EDF3]">
                        {item.projectTitle || item.fileName}
                      </span>
                      {item.projectSlug && (
                        <a
                          href={`https://modrinth.com/mod/${item.projectSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#8B949E] hover:text-emerald-400"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#8B949E]">
                      {item.status === "update_available" ? (
                        <>
                          <span>{item.currentVersion || item.fileName}</span>
                          <ArrowRight className="h-3 w-3 text-emerald-400" />
                          <span className="text-emerald-300">
                            {item.latestVersion}
                          </span>
                          {item.sizeBytes && (
                            <span>({formatBytes(item.sizeBytes)})</span>
                          )}
                        </>
                      ) : item.status === "up_to_date" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400/90">
                          <CheckCircle2 className="h-3 w-3" />
                          {isZh ? "已是最新" : "Up to date"} ({item.latestVersion})
                        </span>
                      ) : item.status === "not_ported" ? (
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          <AlertTriangle className="h-3 w-3" />
                          {isZh
                            ? `暂未出 MC ${mcVersion} (${loader}) 版`
                            : `No MC ${mcVersion} (${loader}) build yet`}
                        </span>
                      ) : (
                        <span>
                          {item.fileName} ·{" "}
                          {isZh
                            ? "Modrinth 未收录（可能来自 CurseForge）"
                            : "Not on Modrinth (CurseForge / custom)"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {item.status === "update_available" && item.downloadUrl && (
                  <a
                    href={item.downloadUrl}
                    download={item.latestFileName}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1.5 font-mono text-xs font-semibold text-[#0D1117] hover:bg-emerald-400 transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{isZh ? "下载新版 .jar" : "Update .jar"}</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
