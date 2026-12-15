export interface DemoLogSample {
  id: string;
  label: string;
  badge: string;
  content: string;
}

export const DEMO_LOG_SAMPLES: DemoLogSample[] = [
  {
    id: "mc-26-4-java-25",
    label: "MC 26.4 Java 25 Error",
    badge: "26.4 Hot",
    content: `[14:22:08] [main/INFO]: Starting Minecraft server version 26.4 (Deep Freeze)
[14:22:08] [main/INFO]: Loading Paper 26.4-18 on Java 21.0.5 (Eclipse Adoptium)
[14:22:09] [main/FATAL]: Failed to start the minecraft server
java.lang.UnsupportedClassVersionError: net/minecraft/server/Main has been compiled by a more recent version of the Java Runtime (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0
\tat java.base/java.lang.ClassLoader.defineClass1(Native Method)
\tat java.base/java.lang.ClassLoader.defineClass(ClassLoader.java:1027)
\tat java.base/jdk.internal.loader.BuiltinClassLoader.defineClass(BuiltinClassLoader.java:862)
\tat io.papermc.paperclip.Paperclip.main(Paperclip.java:42)
User home: C:\\Users\\AlexGaming\\AppData\\Roaming\\.minecraft
Server IP: 192.168.1.45:25565`,
  },
  {
    id: "client-mod-server",
    label: "Client Mod on Server",
    badge: "NeoForge",
    content: `---- Minecraft Crash Report ----
Time: 2026-12-06 21:14:32
Description: Mod loading error has occurred

java.lang.RuntimeException: Attempted to load class net/minecraft/client/gui/screens/Screen for invalid dist DEDICATED_SERVER
\tat net.neoforged.fml.loading.RuntimeDistCleaner.processClassWithFlags(RuntimeDistCleaner.java:57)
\tat cpw.mods.modlauncher.LaunchPluginHandler.offerClassNodeToPlugins(LaunchPluginHandler.java:94)
Caused by: java.lang.RuntimeException: Invalid dist DEDICATED_SERVER while loading mod file sodium-neoforge-0.6.5-mc26.4.jar (sodium)
\tat net.caffeinemc.mods.sodium.client.SodiumClientMod.<init>(SodiumClientMod.java:28)

-- System Details --
\tMinecraft Version: 26.4
\tOperating System: Windows 11 (amd64) version 10.0
\tJava Version: 25.0.1, Eclipse Adoptium
\tMemory: 2147483648 bytes (2048 MiB) / 6442450944 bytes (6144 MiB)
\tModLauncher: NeoForge 26.4.12
\tMod List: 94 mods loaded
\tFile: C:\\Users\\PlayerOne\\Desktop\\mc-server\\mods\\sodium-neoforge-0.6.5-mc26.4.jar`,
  },
  {
    id: "oom-heap-space",
    label: "Out of Memory (OOM)",
    badge: "RAM Crash",
    content: `---- Minecraft Crash Report ----
Time: 2026-12-06 19:05:11
Description: Exception in server tick loop

java.lang.OutOfMemoryError: Java heap space
\tat java.base/java.util.Arrays.copyOf(Arrays.java:3512)
\tat net.minecraft.world.level.chunk.PalettedContainer.recreate(PalettedContainer.java:141)
\tat net.minecraft.server.level.ChunkMap.lambda$scheduleChunkLoad$16(ChunkMap.java:612)

-- System Details --
\tMinecraft Version: 1.21.4
\tOperating System: Linux (amd64) version 6.8.0
\tJava Version: 21.0.4, Oracle Corporation
\tMemory: 12582912 bytes (12 MiB) / 4294967296 bytes (4096 MiB) up to 4294967296 bytes (4096 MiB)
\tJVM Flags: 2 total; -Xms4G -Xmx4G
\tFabric Mods: 142 mods loaded
\tDirectory: /home/mcadmin/servers/survival-smp/world`,
  },
  {
    id: "silent-render-latest-log",
    label: "Silent Render Bug (latest.log)",
    badge: "No Crash",
    content: `[18:41:02] [main/INFO]: Loading Minecraft 1.21.4 with Fabric Loader 0.16.10
[18:41:03] [main/INFO]: Loading 168 mods: fabric-api, sodium, iris, flywheel, create, simple_clouds, wakes
[18:41:05] [main/INFO]: Sound engine started
[18:41:11] [Render thread/WARN]: [Iris] Shader compilation failed for gbuffers_water.fsh — falling back to default pipeline
[18:41:12] [Render thread/ERROR]: OpenGL debug message: id=1282, source=API, type=ERROR, message=GL_INVALID_OPERATION in glDrawElements (flywheel + iris backend conflict)
[18:41:12] [Render thread/WARN]: [Mixin] @Inject target net/minecraft/client/renderer/LevelRenderer.renderClouds from mod simple_clouds skipped (conflict with iris)
[18:41:14] [Worker-Main-4/WARN]: Skipping broken datapack entry wakes:shaders/water_ripple.json
[18:41:15] [Render thread/INFO]: Created: 2048x2048x4 minecraft:textures/atlas/blocks.png-atlas`,
  },
];
