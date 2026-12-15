import { gzipSync } from "node:zlib";
import { CRASH_RULES } from "../src/lib/crash/rules";
import { analyzeCrashLog } from "../src/lib/crash/analyzer";
import { DEMO_LOG_SAMPLES } from "../src/lib/crash/samples";
import {
  calculateServerRam,
  generateStartupFlags,
} from "../src/lib/ram/calculator";
import { parseLevelDatBuffer } from "../src/lib/world/nbtParser";
import {
  getExactModDownload,
  searchCompatibleMods,
} from "../src/lib/world/modrinth";
import {
  DEMO_MOD_DIFF,
  diffModLists,
  parseModListFromText,
} from "../src/lib/diff/modDiff";
import {
  checkModUpdatesByHashes,
  computeSha1Hex,
} from "../src/lib/world/modUpdater";

function buildFakeLevelDat(
  levelName: string,
  mcVersion: string,
  brand: string
): ArrayBuffer {
  const parts: Buffer[] = [];
  const strTag = (name: string, val: string) => {
    const nb = Buffer.from(name, "utf8");
    const vb = Buffer.from(val, "utf8");
    const b = Buffer.alloc(1 + 2 + nb.length + 2 + vb.length);
    let o = 0;
    b.writeUInt8(8, o++);
    b.writeUInt16BE(nb.length, o);
    o += 2;
    nb.copy(b, o);
    o += nb.length;
    b.writeUInt16BE(vb.length, o);
    o += 2;
    vb.copy(b, o);
    return b;
  };
  const openCompound = (name: string) => {
    const nb = Buffer.from(name, "utf8");
    const b = Buffer.alloc(1 + 2 + nb.length);
    b.writeUInt8(10, 0);
    b.writeUInt16BE(nb.length, 1);
    nb.copy(b, 3);
    return b;
  };
  const listOfOneString = (name: string, val: string) => {
    const nb = Buffer.from(name, "utf8");
    const vb = Buffer.from(val, "utf8");
    const b = Buffer.alloc(1 + 2 + nb.length + 1 + 4 + 2 + vb.length);
    let o = 0;
    b.writeUInt8(9, o++);
    b.writeUInt16BE(nb.length, o);
    o += 2;
    nb.copy(b, o);
    o += nb.length;
    b.writeUInt8(8, o++);
    b.writeInt32BE(1, o);
    o += 4;
    b.writeUInt16BE(vb.length, o);
    o += 2;
    vb.copy(b, o);
    return b;
  };

  parts.push(openCompound(""));
  parts.push(openCompound("Data"));
  parts.push(strTag("LevelName", levelName));
  parts.push(openCompound("Version"));
  parts.push(strTag("Name", mcVersion));
  parts.push(Buffer.from([0]));
  parts.push(listOfOneString("ServerBrands", brand));
  parts.push(Buffer.from([0]));
  parts.push(Buffer.from([0]));

  const gz = gzipSync(Buffer.concat(parts));
  return gz.buffer.slice(gz.byteOffset, gz.byteOffset + gz.byteLength);
}

async function main() {
  let passed = 0;
  let failed = 0;

  function check(name: string, cond: boolean, detail?: string) {
    if (cond) {
      passed++;
    } else {
      failed++;
      console.error("FAIL:", name, detail || "");
    }
  }

  // 1. All 20 crash rules
  for (const rule of CRASH_RULES) {
    const res = analyzeCrashLog(rule.sampleSnippet);
    check(
      `Rule ${rule.id}`,
      res.primaryIssue?.rule.id === rule.id,
      `got ${res.primaryIssue?.rule.id}`
    );
  }

  // 2. Silent render / shader / mixin latest.log scanner
  const silentDemo = DEMO_LOG_SAMPLES.find(
    (s) => s.id === "silent-render-latest-log"
  );
  check("Silent demo sample exists", Boolean(silentDemo));
  if (silentDemo) {
    const res = analyzeCrashLog(silentDemo.content);
    check("Silent log has no hard crash", res.primaryIssue === null);
    check(
      "Silent log flags render warnings",
      res.silentDiagnostics.renderWarnings.length >= 2
    );
    check(
      "Silent log flags visual mods (iris + flywheel)",
      res.silentDiagnostics.suspectedVisualMods.includes("iris") &&
        res.silentDiagnostics.suspectedVisualMods.includes("flywheel")
    );
    check("Silent log detects 168 mods", res.metadata.modCount === 168);
  }

  // 3. Mod Diff & Render Risk detector
  const before = parseModListFromText(DEMO_MOD_DIFF.before);
  const after = parseModListFromText(DEMO_MOD_DIFF.after);
  const diff = diffModLists(before, after);
  check("Mod diff added == 5", diff.added.length === 5, `got ${diff.added.length}`);
  check(
    "Mod diff updated == 3 (sodium/create/flywheel)",
    diff.updated.length === 3,
    `got ${diff.updated.length}`
  );
  check(
    "Mod diff removed == 1 (appleskin)",
    diff.removed.length === 1 && diff.removed[0].key === "appleskin",
    `got ${diff.removed.map((m) => m.key).join(",")}`
  );
  check(
    "Mod diff tags render risks >= 5",
    diff.renderRiskCount >= 5,
    `got ${diff.renderRiskCount}`
  );

  // Also test Fabric & Forge log format parsing
  const fabricParsed = parseModListFromText(
    "- sodium 0.6.13\n- simple_clouds 0.7.2\n- wakes_reforged 1.2.1"
  );
  check("Fabric log mod parsing", fabricParsed.length === 3);
  const forgeParsed = parseModListFromText(
    "sable-neoforge-1.1.0.jar |Sable |sable |1.1.0 |DONE"
  );
  check(
    "Forge/NeoForge table parsing + render tag",
    forgeParsed.length === 1 && forgeParsed[0].risk === "render"
  );

  // 4. Privacy redaction
  const leaky =
    "User C:\\Users\\SecretName\\mc /Users/macuser/mc /home/linuxuser/mc IP 203.0.113.42:25565 --accessToken abc999\njava.lang.OutOfMemoryError: Java heap space";
  const priv = analyzeCrashLog(leaky);
  check("Privacy no Windows user", !priv.discordHelpCard.includes("SecretName"));
  check("Privacy no Mac user", !priv.discordHelpCard.includes("macuser"));
  check("Privacy no Linux user", !priv.discordHelpCard.includes("linuxuser"));
  check("Privacy no IP", !priv.discordHelpCard.includes("203.0.113.42"));
  check("Privacy no Token", !priv.discordHelpCard.includes("abc999"));
  check("Privacy OOM detected", priv.primaryIssue?.rule.id === "oom-java-heap-space");

  // 5. RAM calculator & ZGC
  const heavy = calculateServerRam({
    mcVersion: "26.4",
    serverCore: "heavy-modpack",
    players: 16,
    modsOrPlugins: 300,
    highViewDistance: true,
    preGeneratedWorld: false,
    heavyRedstone: true,
  });
  const zgcFlags = generateStartupFlags({
    allocatedRamGb: heavy.recommendedRamGb,
    gcType: "zgc",
    javaVersion: 25,
    includeContainerOverhead: true,
  });
  check(
    "Heavy 26.4 Modpack ZGC + overhead",
    heavy.recommendedRamGb >= 16 &&
      heavy.recommendedGc === "zgc" &&
      zgcFlags.xmxMb < heavy.recommendedRamGb * 1024
  );

  // 6. Real GZip + Binary NBT level.dat parser
  const fakeDat = buildFakeLevelDat("Winter Survival", "26.4", "neoforge");
  const world = await parseLevelDatBuffer(fakeDat);
  check(
    "NBT level.dat parses 26.4 neoforge",
    world.levelName === "Winter Survival" &&
      world.mcVersion === "26.4" &&
      world.detectedLoader === "neoforge"
  );

  // 7. Live Modrinth API v2 check
  const search = await searchCompatibleMods({
    query: "sodium",
    mcVersion: "1.21.4",
    loader: "fabric",
    limit: 3,
  });
  const sodium = search.hits.find((h) => h.slug === "sodium") || search.hits[0];
  const dl = sodium
    ? await getExactModDownload({
        projectId: sodium.project_id,
        mcVersion: "1.21.4",
        loader: "fabric",
      })
    : null;
  check("Modrinth live .jar lookup", Boolean(dl && dl.url.endsWith(".jar")));

  // 8. Browser SHA-1 + Live Modrinth Batch Update Checker
  const dummyHash = await computeSha1Hex(new TextEncoder().encode("not-a-real-mod").buffer);
  check("SHA-1 digest length == 40", dummyHash.length === 40);
  const batchCheck = await checkModUpdatesByHashes({
    items: [{ fileName: "custom-local-mod.jar", sha1: dummyHash }],
    targetMcVersion: "1.21.4",
    loader: "fabric",
  });
  check(
    "Batch updater marks unknown custom JAR cleanly",
    batchCheck.length === 1 && batchCheck[0].status === "unknown"
  );

  console.log(`TEST_SUMMARY: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main();
