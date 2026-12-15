import type { ModLoaderTarget } from "./nbtParser";

export type ModUpdateStatus =
  | "update_available"
  | "up_to_date"
  | "not_ported"
  | "unknown";

export interface CheckedModUpdate {
  fileName: string;
  sha1: string;
  status: ModUpdateStatus;
  projectId?: string;
  projectTitle?: string;
  projectSlug?: string;
  iconUrl?: string | null;
  currentVersion?: string;
  latestVersion?: string;
  downloadUrl?: string;
  latestFileName?: string;
  sizeBytes?: number;
}

const MODRINTH_API = "https://api.modrinth.com/v2";

export async function computeSha1Hex(buffer: ArrayBuffer): Promise<string> {
  const hashBuf = await crypto.subtle.digest("SHA-1", buffer);
  const bytes = new Uint8Array(hashBuf);
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

interface ModrinthVersionResp {
  id: string;
  project_id: string;
  version_number: string;
  files: Array<{
    hashes: { sha1?: string };
    url: string;
    filename: string;
    primary: boolean;
    size: number;
  }>;
}

interface ModrinthProjectSummary {
  id: string;
  slug: string;
  title: string;
  icon_url: string | null;
}

/**
 * Checks a list of local .jar SHA-1 hashes against Modrinth's official batch APIs.
 * Files never leave the browser — only 40-char SHA-1 digests are sent.
 */
export async function checkModUpdatesByHashes(params: {
  items: { fileName: string; sha1: string }[];
  targetMcVersion: string;
  loader: ModLoaderTarget;
}): Promise<CheckedModUpdate[]> {
  if (params.items.length === 0) return [];

  // Process in chunks of 100 hashes to stay well within API payload limits
  const allHashes = params.items.map((x) => x.sha1);
  const currentMap: Record<string, ModrinthVersionResp> = {};
  const latestMap: Record<string, ModrinthVersionResp> = {};

  for (let i = 0; i < allHashes.length; i += 100) {
    const chunk = allHashes.slice(i, i + 100);

    const [curRes, updRes] = await Promise.all([
      fetch(`${MODRINTH_API}/version_files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hashes: chunk, algorithm: "sha1" }),
      }),
      fetch(`${MODRINTH_API}/version_files/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hashes: chunk,
          algorithm: "sha1",
          loaders: [params.loader],
          game_versions: [params.targetMcVersion],
        }),
      }),
    ]);

    if (curRes.ok) {
      const data = (await curRes.json()) as Record<string, ModrinthVersionResp>;
      Object.assign(currentMap, data);
    }
    if (updRes.ok) {
      const data = (await updRes.json()) as Record<string, ModrinthVersionResp>;
      Object.assign(latestMap, data);
    }
  }

  // Batch fetch project names & icons in one request
  const projectIds = Array.from(
    new Set(
      [...Object.values(currentMap), ...Object.values(latestMap)].map(
        (v) => v.project_id
      )
    )
  );

  const projectMap = new Map<string, ModrinthProjectSummary>();
  if (projectIds.length > 0) {
    for (let i = 0; i < projectIds.length; i += 100) {
      const idChunk = projectIds.slice(i, i + 100);
      try {
        const projRes = await fetch(
          `${MODRINTH_API}/projects?ids=${encodeURIComponent(
            JSON.stringify(idChunk)
          )}`
        );
        if (projRes.ok) {
          const projs = (await projRes.json()) as ModrinthProjectSummary[];
          for (const p of projs) projectMap.set(p.id, p);
        }
      } catch {
        // Fallback cleanly to filenames if metadata fetch fails
      }
    }
  }

  const results: CheckedModUpdate[] = params.items.map(({ fileName, sha1 }) => {
    const cur = currentMap[sha1];
    const latest = latestMap[sha1];

    if (!cur && !latest) {
      return { fileName, sha1, status: "unknown" };
    }

    const projectId = (latest || cur)?.project_id;
    const proj = projectId ? projectMap.get(projectId) : undefined;

    if (cur && !latest) {
      return {
        fileName,
        sha1,
        status: "not_ported",
        projectId,
        projectTitle: proj?.title,
        projectSlug: proj?.slug,
        iconUrl: proj?.icon_url,
        currentVersion: cur.version_number,
      };
    }

    const latestFile =
      latest.files.find((f) => f.primary) || latest.files[0];
    const latestSha1 = latestFile?.hashes?.sha1;
    const isUpToDate =
      latestSha1 === sha1 || (cur && cur.id === latest.id);

    return {
      fileName,
      sha1,
      status: isUpToDate ? "up_to_date" : "update_available",
      projectId,
      projectTitle: proj?.title,
      projectSlug: proj?.slug,
      iconUrl: proj?.icon_url,
      currentVersion: cur?.version_number,
      latestVersion: latest.version_number,
      downloadUrl: latestFile?.url,
      latestFileName: latestFile?.filename,
      sizeBytes: latestFile?.size,
    };
  });

  // Sort: Updates first, then Not Ported, then Up to Date, then Unknown
  const order: Record<ModUpdateStatus, number> = {
    update_available: 0,
    not_ported: 1,
    up_to_date: 2,
    unknown: 3,
  };
  return results.sort(
    (a, b) =>
      order[a.status] - order[b.status] ||
      (a.projectTitle || a.fileName).localeCompare(b.projectTitle || b.fileName)
  );
}
