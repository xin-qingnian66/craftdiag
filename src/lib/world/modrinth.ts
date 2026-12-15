import type { ModLoaderTarget } from "./nbtParser";

export interface ModrinthModHit {
  project_id: string;
  slug: string;
  title: string;
  description: string;
  author: string;
  downloads: number;
  icon_url: string | null;
  categories: string[];
  client_side: string;
  server_side: string;
}

export interface ModrinthFileDownload {
  versionId: string;
  versionNumber: string;
  filename: string;
  url: string;
  sizeBytes: number;
  requiredDependencies: {
    projectId: string;
    title: string;
    slug: string;
    downloadUrl: string | null;
    filename: string | null;
  }[];
}

const MODRINTH_API = "https://api.modrinth.com/v2";

export type ModSortOption = "downloads" | "updated" | "newest" | "relevance";

export async function searchCompatibleMods(params: {
  query: string;
  mcVersion: string;
  loader: ModLoaderTarget;
  category?: string;
  sort?: ModSortOption;
  limit?: number;
  offset?: number;
}): Promise<{ hits: ModrinthModHit[]; totalHits: number }> {
  const facetGroups: string[][] = [
    ["project_type:mod"],
    [`versions:${params.mcVersion}`],
    [`categories:${params.loader}`],
  ];
  if (params.category && params.category !== "all") {
    facetGroups.push([`categories:${params.category}`]);
  }

  const url = new URL(`${MODRINTH_API}/search`);
  if (params.query.trim()) {
    url.searchParams.set("query", params.query.trim());
  }
  url.searchParams.set("facets", JSON.stringify(facetGroups));
  url.searchParams.set("limit", String(params.limit || 24));
  if (params.offset && params.offset > 0) {
    url.searchParams.set("offset", String(params.offset));
  }
  const sortMode =
    params.sort || (params.query.trim() ? "relevance" : "downloads");
  url.searchParams.set("index", sortMode);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Modrinth search failed (${res.status})`);
  }

  const data = await res.json();
  return {
    hits: (data.hits || []) as ModrinthModHit[],
    totalHits: Number(data.total_hits || 0),
  };
}

export async function getExactModDownload(params: {
  projectId: string;
  mcVersion: string;
  loader: ModLoaderTarget;
}): Promise<ModrinthFileDownload | null> {
  const url = new URL(`${MODRINTH_API}/project/${params.projectId}/version`);
  url.searchParams.set("game_versions", JSON.stringify([params.mcVersion]));
  url.searchParams.set("loaders", JSON.stringify([params.loader]));

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Failed to fetch mod versions (${res.status})`);
  }

  const versions = (await res.json()) as Array<{
    id: string;
    version_number: string;
    files: Array<{
      url: string;
      filename: string;
      primary: boolean;
      size: number;
    }>;
    dependencies: Array<{
      project_id: string | null;
      dependency_type: string;
    }>;
  }>;

  if (!versions || versions.length === 0) return null;

  const latest = versions[0];
  const primaryFile =
    latest.files.find((f) => f.primary) || latest.files[0];
  if (!primaryFile) return null;

  // Resolve up to 3 required dependencies so users don't crash on missing libraries
  const reqDepIds = Array.from(
    new Set(
      (latest.dependencies || [])
        .filter((d) => d.dependency_type === "required" && d.project_id)
        .map((d) => d.project_id as string)
    )
  ).slice(0, 3);

  const requiredDependencies = await Promise.all(
    reqDepIds.map(async (depId) => {
      try {
        const [projRes, verRes] = await Promise.all([
          fetch(`${MODRINTH_API}/project/${depId}`),
          fetch(
            `${MODRINTH_API}/project/${depId}/version?game_versions=${encodeURIComponent(
              JSON.stringify([params.mcVersion])
            )}&loaders=${encodeURIComponent(JSON.stringify([params.loader]))}`
          ),
        ]);
        const proj = projRes.ok ? await projRes.json() : null;
        const depVersions = verRes.ok ? await verRes.json() : [];
        const depFile =
          depVersions?.[0]?.files?.find((f: { primary: boolean }) => f.primary) ||
          depVersions?.[0]?.files?.[0];
        return {
          projectId: depId,
          title: proj?.title || depId,
          slug: proj?.slug || depId,
          downloadUrl: depFile?.url || null,
          filename: depFile?.filename || null,
        };
      } catch {
        return {
          projectId: depId,
          title: depId,
          slug: depId,
          downloadUrl: null,
          filename: null,
        };
      }
    })
  );

  return {
    versionId: latest.id,
    versionNumber: latest.version_number,
    filename: primaryFile.filename,
    url: primaryFile.url,
    sizeBytes: primaryFile.size,
    requiredDependencies,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDownloads(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
