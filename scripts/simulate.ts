import { gzipSync } from "node:zlib";
import { analyzeCrashLog } from "../src/lib/crash/analyzer";
import { parseLevelDatBuffer } from "../src/lib/world/nbtParser";
import {
  getExactModDownload,
  searchCompatibleMods,
} from "../src/lib/world/modrinth";
import {
  calculateServerRam,
  generateStartupFlags,
} from "../src/lib/ram/calculator";

async function main() {
  // 场景 A：120 行杂乱 WARN 噪音 + MC 26.4 Java 25 崩溃 + 本地路径和 IP
  const noise = Array.from(
    { length: 120 },
    (_, i) =>
      `[12:00:${String(i % 60).padStart(2, "0")}] [main/WARN]: Optional hook skipped for mod_${i}`
  ).join("\n");
  const logA = `${noise}\n[12:02:01] [main/INFO]: Starting Minecraft server version 26.4\n[12:02:01] [main/FATAL]: java.lang.UnsupportedClassVersionError: class file version 69.0\nPath: C:\\Users\\Mike\\mc_server\\server.jar IP: 45.33.12.9:25565`;
  const resA = analyzeCrashLog(logA);
  console.log("=== 场景A：噪音日志 + MC 26.4 缺 Java 25 ===");
  console.log("命中规则:", resA.primaryIssue?.rule.title);
  console.log("版本:", resA.metadata.mcVersion, "| 隐私抹除:", resA.privacyStats);
  console.log(
    "脱敏检查:",
    resA.discordHelpCard.includes("Mike") ||
      resA.discordHelpCard.includes("45.33.12.9")
      ? "泄漏"
      : "已完全脱敏"
  );

  // 场景 B：客户端光影 Mod 误装进 NeoForge 服务端
  const logB = `---- Minecraft Crash Report ----
java.lang.RuntimeException: Attempted to load class net/minecraft/client/gui/screens/Screen for invalid dist DEDICATED_SERVER
Caused by: java.lang.RuntimeException: Mod file iris-neoforge-1.8.0.jar failed
-- System Details --
\tMinecraft Version: 1.21.4
\tModLauncher: NeoForge 21.4.1`;
  const resB = analyzeCrashLog(logB);
  console.log("\n=== 场景B：客户端 Mod 误装服务端 ===");
  console.log("命中规则:", resB.primaryIssue?.rule.shortTitle);
  console.log("一键复制凶手:", resB.primaryIssue?.culprits);

  // 场景 C：真实 GZip 压缩 level.dat 存档 -> 自动识别 -> 搜 Iris -> 拉直链 + 必装前置库
  const strTag = (n: string, v: string) => {
    const nb = Buffer.from(n);
    const vb = Buffer.from(v);
    const b = Buffer.alloc(5 + nb.length + vb.length);
    b.writeUInt8(8, 0);
    b.writeUInt16BE(nb.length, 1);
    nb.copy(b, 3);
    b.writeUInt16BE(vb.length, 3 + nb.length);
    vb.copy(b, 5 + nb.length);
    return b;
  };
  const openC = (n: string) => {
    const nb = Buffer.from(n);
    const b = Buffer.alloc(3 + nb.length);
    b.writeUInt8(10, 0);
    b.writeUInt16BE(nb.length, 1);
    nb.copy(b, 3);
    return b;
  };
  const list1 = (n: string, v: string) => {
    const nb = Buffer.from(n);
    const vb = Buffer.from(v);
    const b = Buffer.alloc(10 + nb.length + vb.length);
    b.writeUInt8(9, 0);
    b.writeUInt16BE(nb.length, 1);
    nb.copy(b, 3);
    b.writeUInt8(8, 3 + nb.length);
    b.writeInt32BE(1, 4 + nb.length);
    b.writeUInt16BE(vb.length, 8 + nb.length);
    vb.copy(b, 10 + nb.length);
    return b;
  };
  const gz = gzipSync(
    Buffer.concat([
      openC(""),
      openC("Data"),
      strTag("LevelName", "MySMP_1214"),
      openC("Version"),
      strTag("Name", "1.21.4"),
      Buffer.from([0]),
      list1("ServerBrands", "fabric"),
      Buffer.from([0]),
      Buffer.from([0]),
    ])
  );
  const world = await parseLevelDatBuffer(
    gz.buffer.slice(gz.byteOffset, gz.byteOffset + gz.byteLength)
  );
  const mods = await searchCompatibleMods({
    query: "iris",
    mcVersion: world.mcVersion,
    loader: world.detectedLoader,
    limit: 3,
  });
  const iris = mods.hits.find((h) => h.slug === "iris") || mods.hits[0];
  const dl = await getExactModDownload({
    projectId: iris.project_id,
    mcVersion: world.mcVersion,
    loader: world.detectedLoader,
  });
  console.log("\n=== 场景C：拖入真实压缩 level.dat -> 搜 Iris 并拉直链+前置 ===");
  console.log(
    "自动识别:",
    world.levelName,
    "| MC",
    world.mcVersion,
    "| 加载器:",
    world.detectedLoader
  );
  console.log("命中 Mod:", iris.title, "| 直链文件:", dl?.filename);
  console.log(
    "自动标出必装前置库:",
    dl?.requiredDependencies.map((d) => `${d.title} (${d.filename || "link"})`)
  );

  // 场景 D：12人 + 220 Mod + 高视距 + MC 26.4 开服算内存
  const ram = calculateServerRam({
    mcVersion: "26.4",
    serverCore: "heavy-modpack",
    players: 12,
    modsOrPlugins: 220,
    highViewDistance: true,
    preGeneratedWorld: false,
    heavyRedstone: true,
  });
  const fl = generateStartupFlags({
    allocatedRamGb: ram.recommendedRamGb,
    gcType: ram.recommendedGc,
    javaVersion: ram.recommendedJava,
    includeContainerOverhead: true,
  });
  console.log("\n=== 场景D：12人 + 220 Mod + 高视距 + MC 26.4 ===");
  console.log(
    `建议内存: ${ram.minRamGb}GB 最低 / ${ram.recommendedRamGb}GB 推荐 | Java ${ram.recommendedJava} | GC: ${ram.recommendedGc.toUpperCase()}`
  );
  console.log("启动参数:", fl.command);
}

main();
