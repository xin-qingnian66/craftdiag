import { CrashRule } from "./types";

const IGNORED_MOD_IDS = new Set([
  "minecraft",
  "java",
  "fabricloader",
  "fabric",
  "fabric-api",
  "forge",
  "neoforge",
  "fml",
  "mixin",
  "spongepowered",
  "paper",
  "purpur",
  "spigot",
  "bukkit",
  "server",
  "client",
  "main",
]);

function dedupeClean(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const cleaned = raw.trim().replace(/^['"`(\[]+|['"`)\],;:]+$/g, "");
    if (!cleaned || cleaned.length < 2) continue;
    const lower = cleaned.toLowerCase();
    if (IGNORED_MOD_IDS.has(lower)) continue;
    if (!seen.has(lower)) {
      seen.add(lower);
      out.push(cleaned);
    }
  }
  return out.slice(0, 6);
}

function extractJarNames(text: string): string[] {
  const matches = text.match(/[A-Za-z0-9_.-]+\.jar/g) || [];
  return dedupeClean(
    matches.filter(
      (j) =>
        !/^(server|minecraft|paper|purpur|fabric-server|forge|neoforge|launcher)/i.test(
          j
        )
    )
  );
}

function extractModFromMixin(text: string): string[] {
  const found: string[] = [];
  const patterns = [
    /from mod ([a-z0-9_-]+)/gi,
    /mixins\.([a-z0-9_-]+)\.json/gi,
    /([a-z0-9_-]+)\.mixins\.json/gi,
    /mod\s+'([a-z0-9_-]+)'/gi,
  ];
  for (const p of patterns) {
    let m: RegExpExecArray | null;
    while ((m = p.exec(text)) !== null) {
      if (m[1]) found.push(m[1]);
    }
  }
  return dedupeClean([...found, ...extractJarNames(text)]);
}

function extractModFromFabric(text: string): string[] {
  const found: string[] = [];
  const patterns = [
    /Mod '([^']+)' \(([^)]+)\)/gi,
    /Install ([a-z0-9_-]+),/gi,
    /Replace mod '([^']+)'/gi,
    /depends on \{([^}]+)\}/gi,
  ];
  for (const p of patterns) {
    let m: RegExpExecArray | null;
    while ((m = p.exec(text)) !== null) {
      if (m[1]) found.push(m[1]);
    }
  }
  return dedupeClean([...found, ...extractJarNames(text)]);
}

function extractModFromForge(text: string): string[] {
  const found: string[] = [];
  const patterns = [
    /Mod ([a-z0-9_-]+) requires ([a-z0-9_-]+)/gi,
    /Mod File:\s*([^\r\n]+)/gi,
    /Failure message:\s*([A-Za-z0-9 _-]+)\s*\(([a-z0-9_-]+)\)/gi,
    /modid\s*['"]?([a-z0-9_-]+)['"]?/gi,
  ];
  for (const p of patterns) {
    let m: RegExpExecArray | null;
    while ((m = p.exec(text)) !== null) {
      if (m[2]) found.push(m[2]);
      if (m[1]) found.push(m[1].split(/[\\/]/).pop() || m[1]);
    }
  }
  return dedupeClean([...found, ...extractJarNames(text)]);
}

export const CRASH_RULES: CrashRule[] = [
  {
    id: "java-25-required",
    slug: "unsupported-class-version-69-java-25",
    title: "Minecraft 26.4 Requires Java 25 (Class File Version 69.0)",
    shortTitle: "Java 25 Required (MC 26.4)",
    category: "Java & Environment",
    loaders: "all",
    priority: 100,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "minecraft 26.4 java 25",
      "class file version 69.0 minecraft",
      "unsupportedclassversionerror 69.0",
      "minecraft deep freeze server java version",
    ],
    summary:
      "Your server or client is trying to run Minecraft 26.1–26.4 (Deep Freeze) on an older Java runtime (such as Java 21 or Java 17), but this version strictly requires Java 25.",
    whyItHappens:
      "Starting with the Minecraft 26.1 through 26.4 Deep Freeze cycle, Mojang compiled Minecraft using Java 25 (bytecode class file version 69.0). Older Java versions (like Java 21 = class version 65.0) cannot read Java 25 bytecode and crash immediately on startup.",
    sampleSnippet: `java.lang.UnsupportedClassVersionError: net/minecraft/server/Main has been compiled by a more recent version of the Java Runtime (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0`,
    patterns: [
      /UnsupportedClassVersionError.*class file version 69\.0/i,
      /class file version 69\.0/i,
    ],
    fixSteps: [
      "Install Eclipse Temurin JDK 25 (Adoptium) or Oracle JDK 25 for your operating system.",
      "If using a hosting panel (Pterodactyl / Bisect / Apex), open the Startup tab and switch the Docker Java Image to Java 25.",
      "If launching via a local .bat or .sh script, replace `java` with the full path to your new Java 25 executable, or update your system JAVA_HOME.",
    ],
    proTip:
      "On Java 25, Generational ZGC is enabled by default whenever you pass `-XX:+UseZGC`—great for 16GB+ modded servers.",
    faq: [
      {
        q: "Does Minecraft 26.4 Deep Freeze work on Java 21?",
        a: "No. Minecraft 26.4 requires Java 25 (class file version 69.0). Running it on Java 21 will immediately throw UnsupportedClassVersionError.",
      },
      {
        q: "Will upgrading to Java 25 break my world save?",
        a: "No. Upgrading the Java runtime only changes the engine running Minecraft and does not modify your world files.",
      },
    ],
    relatedSlugs: [
      "unsupported-class-version-java-21",
      "out-of-memory-java-heap-space",
      "server-watchdog-tick-timeout",
    ],
  },
  {
    id: "java-21-or-17-mismatch",
    slug: "unsupported-class-version-java-21",
    title: "Java Version Mismatch (UnsupportedClassVersionError)",
    shortTitle: "Java Version Mismatch",
    category: "Java & Environment",
    loaders: "all",
    priority: 98,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "minecraft unsupportedclassversionerror",
      "class file version 65.0 minecraft",
      "class file version 61.0 minecraft",
      "minecraft wrong java version fix",
    ],
    summary:
      "Your Minecraft version or one of your installed mods was compiled with a newer Java version than the one currently launching the game.",
    whyItHappens:
      "Each Minecraft era requires a matching Java runtime: MC 1.18–1.20.4 needs Java 17 (class 61.0), MC 1.20.5–1.21.x needs Java 21 (class 65.0), and MC 26.1–26.4 needs Java 25 (class 69.0).",
    sampleSnippet: `java.lang.UnsupportedClassVersionError: net/minecraft/bundler/Main has been compiled by a more recent version of the Java Runtime (class file version 65.0), this version of the Java Runtime only recognizes class file versions up to 61.0`,
    patterns: [
      /UnsupportedClassVersionError/i,
      /class file version (61|65|66|67|68)\.0/i,
    ],
    negativePatterns: [/class file version 69\.0/i],
    fixSteps: [
      "Check the class file version number in your error: 61.0 = Java 17, 65.0 = Java 21, 69.0 = Java 25.",
      "Download the matching Adoptium Temurin JDK version (or select it in your launcher / server panel Startup settings).",
      "In Prism Launcher, CurseForge, or Modrinth App, go to Instance Settings → Java and point to the updated `javaw.exe`.",
    ],
    faq: [
      {
        q: "Which Java version do I need for Minecraft 1.21.4?",
        a: "Minecraft 1.20.5 through 1.21.x requires Java 21 (class file version 65.0).",
      },
      {
        q: "Can I have multiple Java versions installed at once?",
        a: "Yes. You can keep Java 17, Java 21, and Java 25 installed side by side and select the right one per server or launcher profile.",
      },
    ],
    relatedSlugs: [
      "unsupported-class-version-69-java-25",
      "fabric-incompatible-mod-set",
      "forge-neoforge-missing-dependency",
    ],
  },
  {
    id: "oom-java-heap-space",
    slug: "out-of-memory-java-heap-space",
    title: "OutOfMemoryError: Java Heap Space (Server/Client Ran Out of RAM)",
    shortTitle: "Out of Memory (Heap Space)",
    category: "Memory & Performance",
    loaders: "all",
    priority: 95,
    confidence: "confirmed",
    affiliateTrigger: "ram",
    seoKeywords: [
      "minecraft outofmemoryerror java heap space",
      "minecraft server ran out of ram",
      "fix java heap space minecraft",
      "how much ram for minecraft server",
    ],
    summary:
      "Minecraft exhausted all allocated Java heap memory (`-Xmx`) while loading chunks, entities, or mods and was forced to crash.",
    whyItHappens:
      "Modded worlds, high view distances, and multiple players exploring ungenerated chunks simultaneously cause RAM usage to spike beyond your current `-Xmx` allocation.",
    sampleSnippet: `java.lang.OutOfMemoryError: Java heap space
    at net.minecraft.world.level.chunk.PalettedContainer.recreate(PalettedContainer.java:141)`,
    patterns: [
      /OutOfMemoryError:\s*Java heap space/i,
      /java\.lang\.OutOfMemoryError(?!.*(Metaspace|GC overhead|Direct buffer))/i,
    ],
    fixSteps: [
      "Increase your `-Xmx` RAM allocation using our Server RAM Calculator (add at least +2GB over your current setting).",
      "Apply Aikar's Flags (under 12GB) or Generational ZGC (16GB+ on Java 21/25) so garbage collection clears old chunks before hitting the ceiling.",
      "Lower `view-distance` in `server.properties` from 12+ down to 8–10 and pre-generate chunks with Chunky.",
    ],
    proTip:
      "If you host on a container panel (Docker / Pterodactyl), always leave 1–1.5GB of headroom between your hosting plan RAM and `-Xmx` to prevent container OOM-kills.",
    faq: [
      {
        q: "Should I allocate all of my PC or server RAM to Minecraft?",
        a: "No. Leave at least 1.5–2GB for the operating system and JVM overhead. Allocating more than 12–16GB with G1GC can actually cause worse lag spikes.",
      },
      {
        q: "Why did my server run out of RAM with only 3 players?",
        a: "Players flying with Elytra or exploring new terrain generate thousands of chunks rapidly, especially with modded worldgen.",
      },
    ],
    relatedSlugs: [
      "out-of-memory-gc-overhead",
      "out-of-memory-metaspace",
      "server-watchdog-tick-timeout",
    ],
  },
  {
    id: "oom-gc-overhead",
    slug: "out-of-memory-gc-overhead",
    title: "OutOfMemoryError: GC Overhead Limit Exceeded",
    shortTitle: "GC Overhead Limit Exceeded",
    category: "Memory & Performance",
    loaders: "all",
    priority: 94,
    confidence: "confirmed",
    affiliateTrigger: "ram",
    seoKeywords: [
      "minecraft gc overhead limit exceeded",
      "outofmemoryerror gc overhead minecraft server",
      "minecraft garbage collection crash",
    ],
    summary:
      "Java spent over 98% of its time trying to clean up memory and recovered less than 2% of heap space, triggering an emergency crash.",
    whyItHappens:
      "Your server is hovering at 99% RAM usage continuously (often due to a memory leak in a mod or an undersized RAM plan) so Java gets trapped in an infinite cleanup loop.",
    sampleSnippet: `java.lang.OutOfMemoryError: GC overhead limit exceeded`,
    patterns: [/GC overhead limit exceeded/i],
    fixSteps: [
      "Increase allocated heap RAM (`-Xmx`) by 2–4GB so the JVM has breathing room to collect garbage cleanly.",
      "Switch your startup command to Aikar's Flags (for ≤12GB) or Generational ZGC (for 16GB+ on Java 21/25).",
      "Install the Spark profiler mod/plugin and run `/spark heapsummary` to verify whether a specific mod is leaking memory.",
    ],
    faq: [
      {
        q: "Is GC overhead limit exceeded the same as Java heap space?",
        a: "They share the same root cause (not enough usable RAM), except GC overhead happens when the server freezes trying to free memory before hitting 100%.",
      },
    ],
    relatedSlugs: [
      "out-of-memory-java-heap-space",
      "server-watchdog-tick-timeout",
      "out-of-memory-metaspace",
    ],
  },
  {
    id: "oom-metaspace",
    slug: "out-of-memory-metaspace",
    title: "OutOfMemoryError: Metaspace or Direct Buffer Memory",
    shortTitle: "Metaspace / Direct Buffer OOM",
    category: "Memory & Performance",
    loaders: "all",
    priority: 92,
    confidence: "confirmed",
    affiliateTrigger: "ram",
    seoKeywords: [
      "minecraft outofmemoryerror metaspace",
      "minecraft direct buffer memory crash",
      "maxmetaspacesize minecraft",
    ],
    summary:
      "The JVM ran out of off-heap memory (Metaspace or Direct Buffer Memory), typically caused by a restrictive startup flag or a huge modpack with 250+ mods.",
    whyItHappens:
      "Large modpacks load tens of thousands of Java classes into Metaspace (outside `-Xmx`). If an old startup script sets a tiny `-XX:MaxMetaspaceSize=256M` or your container has zero RAM headroom outside `-Xmx`, it crashes.",
    sampleSnippet: `java.lang.OutOfMemoryError: Metaspace`,
    patterns: [
      /OutOfMemoryError:\s*Metaspace/i,
      /OutOfMemoryError:\s*Direct buffer memory/i,
    ],
    fixSteps: [
      "Remove any `-XX:MaxMetaspaceSize=...` or `-XX:MaxDirectMemorySize=...` cap from your startup flags so Java can size it dynamically.",
      "Lower `-Xmx` by 1GB relative to your total container/plan RAM so off-heap Metaspace has room to grow without getting killed.",
      "If running 250+ mods on a tight host plan, upgrade to the next RAM tier.",
    ],
    faq: [
      {
        q: "Does increasing -Xmx fix Metaspace errors?",
        a: "Actually the opposite on container hosts! Metaspace lives outside `-Xmx`, so lowering `-Xmx` slightly or removing hard Metaspace caps fixes it.",
      },
    ],
    relatedSlugs: [
      "out-of-memory-java-heap-space",
      "out-of-memory-gc-overhead",
    ],
  },
  {
    id: "invalid-dist-dedicated-server",
    slug: "invalid-dist-dedicated-server",
    title: "Client-Only Mod Installed on Dedicated Server (Invalid Dist)",
    shortTitle: "Client Mod on Server (Invalid Dist)",
    category: "Server-Side Only",
    loaders: ["neoforge", "forge", "fabric"],
    priority: 91,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "invalid dist dedicated_server minecraft",
      "attempted to load class for invalid dist",
      "client only mod on server crash",
      "sodium dedicated server crash",
    ],
    summary:
      "A client-only mod (such as Sodium, Iris, Oculus, Rubidium, Sound Physics, or a HUD/minimap mod) was placed into your server's `/mods` folder.",
    whyItHappens:
      "Dedicated Minecraft servers do not have a graphics screen, sound engine, or GUI classes. When a client-side visual mod tries to load on a server, Forge/NeoForge/Fabric rejects it with `Invalid dist DEDICATED_SERVER`.",
    sampleSnippet: `java.lang.RuntimeException: Attempted to load class net/minecraft/client/gui/screens/Screen for invalid dist DEDICATED_SERVER`,
    patterns: [
      /invalid dist DEDICATED_SERVER/i,
      /Cannot load class .* in environment type SERVER/i,
      /EnvType\.CLIENT.*SERVER/i,
    ],
    extractCulprit: (log, slice) =>
      dedupeClean([
        ...extractJarNames(slice),
        ...extractModFromForge(slice),
        ...extractModFromMixin(slice),
      ]),
    fixSteps: [
      "Remove the flagged client-only mod `.jar` file from your server's `/mods` folder (keep it installed on your own PC client!).",
      "Double-check your server `/mods` folder for other visual-only mods like Sodium, Iris, Oculus, Rubidium, Embeddium, Entity Culling, or Xaeros Minimap.",
      "Restart the server; players can still join with those visual mods enabled on their own computers.",
    ],
    faq: [
      {
        q: "Do players need to uninstall the mod from their PC too?",
        a: "No! Pure client-side mods (shaders, FPS boosters, HUDs) only belong on the player's PC and should simply be removed from the server.",
      },
    ],
    relatedSlugs: [
      "client-class-not-found-on-server",
      "forge-neoforge-missing-dependency",
      "fabric-incompatible-mod-set",
    ],
  },
  {
    id: "client-class-not-found-server",
    slug: "client-class-not-found-on-server",
    title: "Client Render/GUI Class Missing on Server (NoClassDefFoundError)",
    shortTitle: "Client Class Missing on Server",
    category: "Server-Side Only",
    loaders: ["neoforge", "forge", "fabric"],
    priority: 88,
    confidence: "high",
    affiliateTrigger: "none",
    seoKeywords: [
      "noclassdeffounderror net/minecraft/client",
      "minecraft server crash client screen class",
      "classnotfoundexception net.minecraft.client",
    ],
    summary:
      "A mod tried to access a client-side rendering, audio, or GUI class (`net/minecraft/client/...`) while running on a headless dedicated server.",
    whyItHappens:
      "Either you accidentally copied a client-only mod into the server's `/mods` folder, or a mod author forgot to guard client-side code with a server-side check.",
    sampleSnippet: `java.lang.NoClassDefFoundError: net/minecraft/client/Minecraft`,
    patterns: [
      /(NoClassDefFoundError|ClassNotFoundException).*net[/.]minecraft[/.]client/i,
      /(NoClassDefFoundError|ClassNotFoundException).*com[/.]mojang[/.]blaze3d/i,
    ],
    extractCulprit: (log, slice) =>
      dedupeClean([...extractJarNames(slice), ...extractModFromForge(slice)]),
    fixSteps: [
      "Locate the culprit mod named right above or below the `NoClassDefFoundError` stack trace and remove it from the server `/mods` folder.",
      "If it is a content mod (not just a HUD/shader mod), check Modrinth or CurseForge for an updated server-safe build.",
      "Restart your server to confirm clean startup.",
    ],
    faq: [
      {
        q: "Why did it mention com/mojang/blaze3d?",
        a: "Blaze3D is Minecraft's client rendering engine. Any mod referencing Blaze3D on a dedicated server is trying to draw graphics where no monitor exists.",
      },
    ],
    relatedSlugs: [
      "invalid-dist-dedicated-server",
      "mixin-apply-failed",
    ],
  },
  {
    id: "fabric-incompatible-mod-set",
    slug: "fabric-incompatible-mod-set",
    title: "Fabric Loader: Incompatible Mod Set or Missing Dependency",
    shortTitle: "Fabric Incompatible Mod Set",
    category: "Mod & Dependency",
    loaders: ["fabric"],
    priority: 90,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "fabric incompatible mod set",
      "fabric mod resolution failed",
      "minecraft fabric missing dependency fix",
    ],
    summary:
      "Fabric Loader stopped before launch because one or more mods are missing a required library (like Fabric API), target a different Minecraft version, or directly conflict.",
    whyItHappens:
      "Fabric strictly checks version ranges in every mod's `fabric.mod.json` on startup. Upgrading to Minecraft 26.4 without updating Fabric API or core mods is the #1 cause.",
    sampleSnippet: `Incompatible mod set!
net.fabricmc.loader.impl.FormattedException: Mod resolution encountered an incompatible mod set!
\t - Mod 'Sodium' (sodium) 0.6.0 requires version 26.4 of 'Minecraft' (minecraft), but only the wrong version is present: 1.21.4!`,
    patterns: [
      /Incompatible mod set!/i,
      /Mod resolution encountered an incompatible mod set/i,
      /Mod resolution failed/i,
    ],
    extractCulprit: (log, slice) => extractModFromFabric(slice),
    fixSteps: [
      "Read the bullet lines right under `Incompatible mod set!` — Fabric explicitly tells you which mod needs to be installed, updated, or removed.",
      "Make sure you have the exact version of **Fabric API** matching your Minecraft version (e.g., 26.4).",
      "If a mod lists `breaks` with another mod, remove one of the two conflicting mods.",
    ],
    faq: [
      {
        q: "Why does Fabric say I am missing 'fabric' when I already installed Fabric Loader?",
        a: "`fabric` or `fabric-api` refers to the **Fabric API mod JAR** that goes inside your `/mods` folder, which is separate from Fabric Loader itself.",
      },
    ],
    relatedSlugs: [
      "forge-neoforge-missing-dependency",
      "duplicate-mods-found",
      "unsupported-class-version-69-java-25",
    ],
  },
  {
    id: "forge-neoforge-missing-dependency",
    slug: "forge-neoforge-missing-dependency",
    title: "Forge / NeoForge: Missing Dependency or ModLoadingException",
    shortTitle: "Missing Mod Dependency (Forge/NeoForge)",
    category: "Mod & Dependency",
    loaders: ["neoforge", "forge"],
    priority: 89,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "missing or unsupported mandatory dependencies neoforge",
      "forge modloadingexception fix",
      "minecraft mod requires library",
    ],
    summary:
      "A Forge or NeoForge mod failed to load because a required library mod is missing, outdated, or built for a different Minecraft / loader version.",
    whyItHappens:
      "Many mods depend on shared libraries (such as GeckoLib, Architectury, Cloth Config, or Kotlin for Forge). Dropping a mod in without its dependencies halts loading immediately.",
    sampleSnippet: `Missing or unsupported mandatory dependencies:
\tMod ID: 'geckolib', Requested by: 'alexsmobs', Expected range: '[4.7,)', Actual version: '[MISSING]'`,
    patterns: [
      /Missing or unsupported mandatory dependencies/i,
      /ModLoadingException/i,
      /Mod .* requires .* or above/i,
    ],
    extractCulprit: (log, slice) => extractModFromForge(slice),
    fixSteps: [
      "Check the `Mod ID:` and `Requested by:` lines to see which library mod is missing or out of date.",
      "Download the missing library mod for your exact Minecraft version and loader (do not mix Forge JARs on NeoForge or vice versa).",
      "Place the downloaded `.jar` inside `/mods` and relaunch.",
    ],
    faq: [
      {
        q: "Can I use Forge mods on NeoForge?",
        a: "For Minecraft 1.21+ and 26.4, Forge and NeoForge are incompatible. Always download the build specifically labeled for your loader.",
      },
    ],
    relatedSlugs: [
      "fabric-incompatible-mod-set",
      "duplicate-mods-found",
      "invalid-dist-dedicated-server",
    ],
  },
  {
    id: "duplicate-mods",
    slug: "duplicate-mods-found",
    title: "Duplicate Mods Found in Mods Folder",
    shortTitle: "Duplicate Mods Installed",
    category: "Mod & Dependency",
    loaders: ["neoforge", "forge", "fabric"],
    priority: 87,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "duplicate mods found minecraft",
      "duplicatemodsfoundexception fix",
      "two versions of same mod minecraft",
    ],
    summary:
      "Two copies (or two different versions) of the exact same mod exist in your `/mods` folder at the same time.",
    whyItHappens:
      "When updating mods manually or dragging a new modpack zip over an old folder, older `.jar` versions often get left behind alongside the newer version.",
    sampleSnippet: `net.neoforged.fml.loading.EarlyLoadingException: Duplicate mods found: create-26.4-0.6.1.jar, create-26.4-0.6.0.jar`,
    patterns: [
      /Duplicate mods? found/i,
      /DuplicateModsFoundException/i,
      /Found duplicate mod/i,
    ],
    extractCulprit: (log, slice) =>
      dedupeClean([...extractJarNames(slice), ...extractModFromForge(slice)]),
    fixSteps: [
      "Open your `/mods` folder and sort files alphabetically by Name.",
      "Search for the duplicated mod name shown above and delete the older `.jar` version, keeping only the newest one.",
      "Restart Minecraft or your server.",
    ],
    faq: [
      {
        q: "What if I only see one file for that mod in my mods folder?",
        a: "Some mods embed a smaller library inside their JAR (Jar-in-Jar). Check if you also manually installed that embedded library separately.",
      },
    ],
    relatedSlugs: [
      "fabric-incompatible-mod-set",
      "forge-neoforge-missing-dependency",
    ],
  },
  {
    id: "mixin-apply-failed",
    slug: "mixin-apply-failed",
    title: "Mixin Injection Conflict (MixinApplyError / MixinTransformerError)",
    shortTitle: "Mixin Mod Conflict",
    category: "Mod & Dependency",
    loaders: ["fabric", "neoforge", "forge"],
    priority: 82,
    confidence: "suspected",
    affiliateTrigger: "none",
    seoKeywords: [
      "minecraft mixinapplyerror fix",
      "mixintransformererror minecraft crash",
      "invalidmixinexception fix",
    ],
    summary:
      "Two mods tried to modify the exact same piece of Minecraft's internal code (via Mixin), or one mod's Mixin is incompatible with your Minecraft version.",
    whyItHappens:
      "Performance mods, shader loaders, and gameplay overhauls inject code into Minecraft at startup. When two mods edit the same method—or a mod wasn't updated for 26.4—Mixin aborts the launch.",
    sampleSnippet: `org.spongepowered.asm.mixin.transformer.throwables.MixinTransformerError: An unexpected critical error was encountered
Caused by: org.spongepowered.asm.mixin.throwables.MixinApplyError: Mixin [lithium.mixins.json:world.ChunkMixin] from mod lithium FAILED`,
    patterns: [
      /MixinApplyError/i,
      /MixinTransformerError/i,
      /InvalidMixinException/i,
      /Critical injection failure/i,
    ],
    extractCulprit: (log, slice) => extractModFromMixin(slice),
    fixSteps: [
      "Check the suspected mod(s) extracted above (especially optimization mods like Lithium, Sodium, ModernFix, or newly added mods).",
      "Update the suspected mod and your mod loader (Fabric / NeoForge) to the latest patch version.",
      "If the crash persists, temporarily move the suspected mod out of `/mods` to confirm whether it conflicts with another mod, or paste the Discord Help Card below in the mod's support channel.",
    ],
    faq: [
      {
        q: "Why does Mixin sometimes blame the wrong mod?",
        a: "If Mod A rewrites a Minecraft method and Mod B tries to inject into it second, the crash log often prints Mod B even though Mod A caused the incompatibility.",
      },
    ],
    relatedSlugs: [
      "fabric-incompatible-mod-set",
      "forge-neoforge-missing-dependency",
      "client-class-not-found-on-server",
    ],
  },
  {
    id: "server-watchdog-timeout",
    slug: "server-watchdog-tick-timeout",
    title: "Server Watchdog Crash (Single Tick Took Over 60 Seconds)",
    shortTitle: "Server Watchdog Timeout (CPU/Lag)",
    category: "Memory & Performance",
    loaders: "all",
    priority: 86,
    confidence: "confirmed",
    affiliateTrigger: "cpu",
    seoKeywords: [
      "a single server tick took 60.00 seconds",
      "minecraft server watchdog crash fix",
      "max-tick-time minecraft server",
    ],
    summary:
      "Your Minecraft server froze for more than 60 seconds on a single game tick, so the built-in Watchdog killed the server to prevent permanent lockup.",
    whyItHappens:
      "Usually caused by an overloaded CPU (too many entities, massive redstone/mob farms, heavy chunk generation) or severe garbage collection pauses on an underpowered host.",
    sampleSnippet: `[Server Watchdog/FATAL]: A single server tick took 60.00 seconds (should be max 0.05)
[Server Watchdog/FATAL]: Considering it to be crashed, server will forcibly shutdown.`,
    patterns: [
      /A single server tick took .* seconds/i,
      /Server Watchdog\/FATAL/i,
      /WatchdogThread/i,
    ],
    extractCulprit: (log, slice) => extractJarNames(slice),
    fixSteps: [
      "Install the **Spark** profiler (`/spark profiler --timeout 60`) to find which entity, chunk, or mod is freezing the main server thread.",
      "Check for runaway mob farms, chunk loaders, or massive item drops in loaded chunks.",
      "Do NOT just set `max-tick-time=-1` permanently — that hides the symptom while players stay frozen. If CPU usage is pinned at 100%, upgrade to higher single-thread CPU hosting.",
    ],
    proTip:
      "Minecraft's main tick loop is mostly single-threaded. Clock speed (GHz) and modern Ryzen/Intel cores matter far more than core count.",
    faq: [
      {
        q: "Should I set max-tick-time=-1 in server.properties?",
        a: "Only temporarily if your server is taking >60 seconds to finish initial modded world generation. Never leave it disabled to mask ongoing lag.",
      },
    ],
    relatedSlugs: [
      "out-of-memory-java-heap-space",
      "ticking-entity-corrupted",
      "ticking-block-entity-corrupted",
    ],
  },
  {
    id: "ticking-entity",
    slug: "ticking-entity-corrupted",
    title: "Ticking Entity Crash (Corrupted Mob or Item in World)",
    shortTitle: "Ticking Entity Crash",
    category: "World & Config",
    loaders: "all",
    priority: 85,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "minecraft ticking entity crash fix",
      "how to remove ticking entity minecraft",
      "exception ticking entity",
    ],
    summary:
      "A specific mob, player, or dropped item in your world caused an unhandled error during a game tick, crashing the server whenever that chunk loads.",
    whyItHappens:
      "Mod updates or buggy AI/NBT data on a single entity can put it into an invalid state. Whenever any player approaches its coordinates, the server crashes again.",
    sampleSnippet: `Description: Ticking entity
Entity Type: minecraft:villager
Entity's Exact location: 245.50, 64.00, -112.30`,
    patterns: [
      /Description:\s*Ticking entity/i,
      /Exception ticking entity/i,
      /Ticking entity/i,
    ],
    negativePatterns: [/Ticking block entity/i],
    extractCulprit: (log, slice) => {
      const m = slice.match(/Entity Type:\s*([a-z0-9_:-]+)/i);
      const coords = slice.match(/Entity's Exact location:\s*([0-9., -]+)/i);
      const out: string[] = [];
      if (m?.[1]) out.push(m[1]);
      if (coords?.[1]) out.push(`Coords: ${coords[1].trim()}`);
      return [...out, ...extractJarNames(slice)];
    },
    fixSteps: [
      "Back up your `/world` folder immediately before editing anything.",
      "If using Forge/NeoForge, open `config/forge-server.toml` (or `neoforge-server.toml`) and temporarily set `removeErroringEntities = true`, start the server once, then set it back to `false`.",
      "Alternatively, note the Entity Type and coordinates above and delete that single entity using Amulet Editor or MCA Selector.",
    ],
    faq: [
      {
        q: "Will removing a ticking entity wipe my whole world?",
        a: "No. Removing the single broken mob or item only deletes that entity; all buildings and inventories stay intact.",
      },
    ],
    relatedSlugs: [
      "ticking-block-entity-corrupted",
      "server-watchdog-tick-timeout",
    ],
  },
  {
    id: "ticking-block-entity",
    slug: "ticking-block-entity-corrupted",
    title: "Ticking Block Entity Crash (Corrupted Machine / Chest / Tile)",
    shortTitle: "Ticking Block Entity Crash",
    category: "World & Config",
    loaders: "all",
    priority: 85,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "minecraft ticking block entity crash",
      "remove ticking block entity",
      "corrupted tile entity minecraft",
    ],
    summary:
      "A placed block with active logic (such as a modded machine, hopper, spawner, or chest) threw an error while ticking and crashed the world.",
    whyItHappens:
      "Modded pipes, storage networks, or multiblock machines can corrupt their NBT data after an abrupt power loss or mod update.",
    sampleSnippet: `Description: Ticking block entity
Block location: World: (128, 70, -44)
Name: create:mechanical_crafter`,
    patterns: [
      /Description:\s*Ticking block entity/i,
      /Ticking block entity/i,
    ],
    extractCulprit: (log, slice) => {
      const name = slice.match(/Name:\s*([a-z0-9_:-]+)/i);
      const loc = slice.match(/Block location:\s*([^\r\n]+)/i);
      const out: string[] = [];
      if (name?.[1]) out.push(name[1]);
      if (loc?.[1]) out.push(loc[1].trim());
      return [...out, ...extractJarNames(slice)];
    },
    fixSteps: [
      "Back up your world folder first.",
      "On Forge/NeoForge, temporarily enable `removeErroringBlockEntities = true` in `neoforge-server.toml` / `forge-server.toml`, boot once to auto-clear the broken block, then turn it back off.",
      "On Fabric or Vanilla, open the world in Amulet Editor, jump to the exact block coordinates listed in the log, and replace the block with Air.",
    ],
    faq: [
      {
        q: "Can I keep removeErroringBlockEntities enabled forever?",
        a: "No, turn it off after the corrupted block is cleared so a temporary glitch doesn't accidentally delete working chests or machines later.",
      },
    ],
    relatedSlugs: [
      "ticking-entity-corrupted",
      "corrupted-config-toml-json",
    ],
  },
  {
    id: "session-lock",
    slug: "session-lock-world-in-use",
    title: "World Already Locked (SessionLock Exception)",
    shortTitle: "World Session Lock Error",
    category: "World & Config",
    loaders: "all",
    priority: 84,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "minecraft session.lock already locked",
      "sessionlock exception minecraft server",
      "failed to check session lock",
    ],
    summary:
      "Minecraft refused to open the world because `session.lock` is still held by another running server process or a previous crash.",
    whyItHappens:
      "Two copies of your Minecraft server are running simultaneously against the same world folder, or a crashed process left a stale `session.lock` file.",
    sampleSnippet: `net.minecraft.util.SessionLock$Exception: /world/session.lock: already locked (possibly by other Minecraft instance?)`,
    patterns: [
      /SessionLock\$Exception/i,
      /session\.lock.*already locked/i,
      /Failed to check session lock/i,
    ],
    fixSteps: [
      "Open Task Manager (Windows) or run `ps aux | grep java` (Linux) and terminate any leftover background Java/Minecraft server process.",
      "Once you are 100% sure no server is running, delete the `session.lock` file inside your `/world` folder.",
      "Start the server again normally.",
    ],
    faq: [
      {
        q: "Is it safe to delete session.lock?",
        a: "Yes, as long as no other Minecraft process is currently running. Minecraft regenerates `session.lock` automatically on startup.",
      },
    ],
    relatedSlugs: ["port-already-in-use-bind-failed", "eula-not-accepted"],
  },
  {
    id: "port-bind-failed",
    slug: "port-already-in-use-bind-failed",
    title: "Failed to Bind to Port (Address Already in Use)",
    shortTitle: "Failed to Bind to Port",
    category: "Server-Side Only",
    loaders: "all",
    priority: 84,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "minecraft failed to bind to port",
      "perhaps a server is already running on that port",
      "address already in use 25565",
    ],
    summary:
      "The server could not claim port `25565` (or your configured port) because another process is using it or `server-ip` is set incorrectly.",
    whyItHappens:
      "Either an old server instance is still running in the background, or you typed your public IP address into `server-ip=` inside `server.properties` (which should almost always be left blank).",
    sampleSnippet: `[Server thread/WARN]: **** FAILED TO BIND TO PORT!
[Server thread/WARN]: The exception was: java.net.BindException: Address already in use: bind`,
    patterns: [
      /FAILED TO BIND TO PORT/i,
      /java\.net\.BindException:\s*(Address already in use|Cannot assign requested address)/i,
    ],
    fixSteps: [
      "Open `server.properties` and make sure `server-ip=` is completely BLANK (nothing after the `=` sign).",
      "Kill any duplicate background `java` process still holding port 25565 (or reboot your host machine).",
      "If intentionally running two servers on one machine, give the second server a different `server-port=` (e.g., `25566`).",
    ],
    faq: [
      {
        q: "Should I put my public IP in server-ip in server.properties?",
        a: "No! Leaving `server-ip=` blank binds to all local network interfaces automatically. Putting a public IP there almost always causes BindException.",
      },
    ],
    relatedSlugs: ["session-lock-world-in-use", "eula-not-accepted"],
  },
  {
    id: "eula-not-accepted",
    slug: "eula-not-accepted",
    title: "Minecraft EULA Not Accepted (Server Stops Immediately)",
    shortTitle: "EULA Not Accepted",
    category: "Server-Side Only",
    loaders: "all",
    priority: 96,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "you need to agree to the eula minecraft",
      "eula.txt minecraft server fix",
    ],
    summary:
      "The server shut down cleanly on first launch because you haven't accepted Mojang's End User License Agreement in `eula.txt` yet.",
    whyItHappens:
      "Every fresh Minecraft server generates `eula.txt` with `eula=false` and exits until you manually change it to `eula=true`.",
    sampleSnippet: `[main/INFO]: You need to agree to the EULA in order to run the server. Go to eula.txt for more info.`,
    patterns: [/You need to agree to the EULA/i, /Failed to load eula\.txt/i],
    fixSteps: [
      "Open `eula.txt` in your main server directory with any text editor.",
      "Change `eula=false` to `eula=true` and save the file.",
      "Start the server again.",
    ],
    faq: [
      {
        q: "What if eula.txt doesn't exist yet?",
        a: "Create a plain text file named `eula.txt` in the same folder as your server JAR containing a single line: `eula=true`.",
      },
    ],
    relatedSlugs: ["port-already-in-use-bind-failed", "session-lock-world-in-use"],
  },
  {
    id: "corrupted-config-file",
    slug: "corrupted-config-toml-json",
    title: "Corrupted Mod Config File (TOML / JSON Parsing Error)",
    shortTitle: "Corrupted Config File (TOML/JSON)",
    category: "World & Config",
    loaders: "all",
    priority: 83,
    confidence: "high",
    affiliateTrigger: "none",
    seoKeywords: [
      "minecraft config parsingexception toml",
      "nightconfig parsingexception minecraft",
      "minecraft jsonsyntaxexception config",
    ],
    summary:
      "One of your mod or server config files (`.toml`, `.json`, or `.yml`) got corrupted or has a syntax typo, preventing startup.",
    whyItHappens:
      "An unexpected power outage, full disk, or missing quote/comma during manual config editing leaves a malformed `.toml` or `.json` file that the config parser rejects.",
    sampleSnippet: `com.electronwill.nightconfig.core.io.ParsingException: Not enough data available
    at com.electronwill.nightconfig.toml.TomlParser.parse(TomlParser.java:54)`,
    patterns: [
      /nightconfig\.core\.io\.ParsingException/i,
      /ConfigLoadingException/i,
      /JsonSyntaxException/i,
    ],
    extractCulprit: (log, slice) => {
      const files = slice.match(/[A-Za-z0-9_./\\-]+\.(toml|json|yml|yaml)/gi) || [];
      return dedupeClean(files.map((f) => f.split(/[\\/]/).pop() || f));
    },
    fixSteps: [
      "Look for the `.toml` or `.json` filename shown in the error (or check your `/config` and `/world/serverconfig` folders for any 0 KB empty files).",
      "Delete (or move aside) that corrupted config file — Minecraft and the mod will automatically regenerate a fresh default copy on next launch.",
      "If you edited the file by hand, validate your syntax (matching quotes, brackets, and commas).",
    ],
    faq: [
      {
        q: "Will deleting a .toml config file delete my world progress?",
        a: "No. Config files only store mod settings (like spawn rates or UI options) and safely regenerate defaults.",
      },
    ],
    relatedSlugs: ["ticking-block-entity-corrupted", "session-lock-world-in-use"],
  },
  {
    id: "opengl-glfw-driver",
    slug: "opengl-glfw-graphics-driver",
    title: "GLFW Error 65542 / OpenGL Graphics Driver Unsupported",
    shortTitle: "GLFW / OpenGL Driver Error",
    category: "Graphics & Client",
    loaders: "all",
    priority: 86,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "glfw error 65542 minecraft fix",
      "wgl the driver does not appear to support opengl",
      "minecraft opengl crash windows",
    ],
    summary:
      "Your graphics driver does not support the OpenGL version required by Minecraft, or Windows assigned Minecraft to a disabled/basic GPU.",
    whyItHappens:
      "Outdated GPU drivers, Remote Desktop (RDP) sessions without OpenGL acceleration, or laptops defaulting `javaw.exe` to a generic display adapter trigger GLFW 65542.",
    sampleSnippet: `GLFW error 65542: WGL: The driver does not appear to support OpenGL`,
    patterns: [
      /GLFW error 6554[23]/i,
      /The driver does not appear to support OpenGL/i,
      /Pixel format not accelerated/i,
    ],
    fixSteps: [
      "Update your NVIDIA, AMD, or Intel graphics driver directly from the manufacturer's website (not Windows Update).",
      "On Windows laptops, open Settings → System → Display → Graphics, add your Java `javaw.exe`, and set it to **High Performance (dedicated GPU)**.",
      "Do not launch the Minecraft client over Windows Remote Desktop (RDP), which disables hardware OpenGL.",
    ],
    faq: [
      {
        q: "Why does GLFW 65542 happen right after a Windows update?",
        a: "Windows Update occasionally overwrites GPU drivers with a basic Microsoft display driver that lacks OpenGL 3.2+ support.",
      },
    ],
    relatedSlugs: ["unsupported-class-version-69-java-25", "out-of-memory-java-heap-space"],
  },
  {
    id: "paper-plugin-error",
    slug: "paper-plugin-invalid-or-event-error",
    title: "Paper / Spigot Plugin Load or API Version Error",
    shortTitle: "Paper / Spigot Plugin Error",
    category: "Mod & Dependency",
    loaders: ["paper"],
    priority: 83,
    confidence: "high",
    affiliateTrigger: "none",
    seoKeywords: [
      "paper invalidpluginexception fix",
      "unsupported api version paper minecraft",
      "could not pass event spigot paper",
    ],
    summary:
      "A Paper, Purpur, or Spigot plugin failed to initialize because it targets a different Minecraft server API version or is missing a dependency plugin (like Vault or ProtocolLib).",
    whyItHappens:
      "Plugins compiled for older server versions (or missing required plugin dependencies) throw `InvalidPluginException` or `UnknownDependencyException` when Paper upgrades to a new version like 26.4.",
    sampleSnippet: `org.bukkit.plugin.InvalidPluginException: Unsupported API version 26.4
\tat org.bukkit.craftbukkit.util.CraftMagicNumbers.checkSupported(CraftMagicNumbers.java:361)`,
    patterns: [
      /InvalidPluginException/i,
      /UnknownDependencyException/i,
      /Unsupported API version/i,
      /Could not pass event .* to /i,
    ],
    extractCulprit: (log, slice) => {
      const found: string[] = [];
      const m1 = slice.match(/Could not pass event \S+ to ([A-Za-z0-9_-]+)/gi);
      if (m1) {
        for (const item of m1) {
          const parts = item.split(/\s+to\s+/i);
          if (parts[1]) found.push(parts[1]);
        }
      }
      const m2 = slice.match(/UnknownDependencyException:\s*Unknown\/missing dependency plugins:\s*\[([^\]]+)\]/i);
      if (m2?.[1]) found.push(...m2[1].split(","));
      return dedupeClean([...found, ...extractJarNames(slice)]);
    },
    fixSteps: [
      "Identify the plugin name listed in the error and download its latest build from Modrinth, Hangar, or SpigotMC supporting your server version.",
      "If the error says `UnknownDependencyException`, install the missing dependency plugin (commonly Vault, PlaceholderAPI, or ProtocolLib).",
      "Restart the server completely — never use `/reload`, which frequently breaks plugins.",
    ],
    faq: [
      {
        q: "Should I use /reload after updating a plugin?",
        a: "No. Paper strongly recommends a full server restart because `/reload` causes memory leaks and breaks plugin event listeners.",
      },
    ],
    relatedSlugs: [
      "unsupported-class-version-69-java-25",
      "server-watchdog-tick-timeout",
    ],
  },
  {
    id: "region-chunk-corruption",
    slug: "region-chunk-corruption-eof-zlib",
    title: "Corrupted World Chunk or Region File (EOFException / ZLIB)",
    shortTitle: "Corrupted Chunk / Region File",
    category: "World & Config",
    loaders: "all",
    priority: 84,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "unexpected end of zlib input stream minecraft",
      "regionfilestorage eofexception minecraft",
      "chunk file is in the wrong location fix",
    ],
    summary:
      "A region file (`.mca`) in your world save was truncated or corrupted (usually after an abrupt power loss or full disk), crashing whenever a player enters that area.",
    whyItHappens:
      "Minecraft compresses chunk data inside `/world/region/r.X.Z.mca` using ZLIB. If the host crashes mid-save or runs out of disk space, the half-written chunk triggers `EOFException`.",
    sampleSnippet: `java.io.EOFException: Unexpected end of ZLIB input stream
\tat java.base/java.util.zip.InflaterInputStream.fill(InflaterInputStream.java:245)
\tat net.minecraft.world.level.chunk.storage.RegionFileStorage.read(RegionFileStorage.java:88)`,
    patterns: [
      /Unexpected end of ZLIB input stream/i,
      /RegionFileStorage.*EOFException/i,
      /Chunk file at .* is in the wrong location/i,
    ],
    extractCulprit: (_log, slice) => {
      const mca = slice.match(/r\.-?\d+\.-?\d+\.mca/gi) || [];
      return dedupeClean(mca);
    },
    fixSteps: [
      "Make a full backup copy of your `/world` folder before attempting repairs.",
      "Check your host's free disk space first — full disks are the #1 cause of corrupted `.mca` region files.",
      "Open your world in **MCA Selector** (or run Fenixin's Minecraft Region Fixer) to locate and delete only the single corrupted chunk so Minecraft regenerates it cleanly.",
    ],
    faq: [
      {
        q: "Do I have to delete the entire region (.mca) file?",
        a: "Only as a last resort (one `.mca` file covers 512×512 blocks). Using MCA Selector lets you delete just the single broken 16×16 chunk while preserving nearby builds.",
      },
    ],
    relatedSlugs: [
      "ticking-block-entity-corrupted",
      "ticking-entity-corrupted",
      "session-lock-world-in-use",
    ],
  },
  {
    id: "invalid-heap-32bit-java",
    slug: "invalid-maximum-heap-size-32bit-java",
    title: "Invalid Maximum Heap Size or 32-Bit Java Memory Limit",
    shortTitle: "Invalid -Xmx / 32-Bit Java Cap",
    category: "Java & Environment",
    loaders: "all",
    priority: 97,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "invalid maximum heap size xmx minecraft",
      "the specified size exceeds the maximum representable size",
      "could not reserve enough space for object heap minecraft",
    ],
    summary:
      "Java rejected your `-Xmx` memory argument before Minecraft could even start — either due to a typo in the flag or because 32-bit (x86) Java is installed instead of 64-bit (x64).",
    whyItHappens:
      "32-bit Java cannot allocate more than ~1.5–2 GB of RAM (`exceeds the maximum representable size`). Alternatively, a typo like `-Xmx 8G` (with an extra space) or `-Xmx8GB` (instead of `-Xmx8G`) causes an immediate launch error.",
    sampleSnippet: `Invalid maximum heap size: -Xmx8192M
The specified size exceeds the maximum representable size.
Error: Could not create the Java Virtual Machine.`,
    patterns: [
      /Invalid maximum heap size/i,
      /exceeds the maximum representable size/i,
      /Could not reserve enough space for .* object heap/i,
    ],
    fixSteps: [
      "Verify your `-Xmx` syntax has NO space and ends with `G` or `M` (correct: `-Xmx8G` or `-Xmx8192M`; wrong: `-Xmx 8G` or `-Xmx8GB`).",
      "Uninstall 32-bit (x86) Java and install **64-bit (x64 / aarch64) Adoptium Temurin JDK** (Java 25 for MC 26.4, Java 21 for MC 1.21.x).",
      "Ensure your PC or host actually has enough free physical RAM above what you requested in `-Xmx`.",
    ],
    faq: [
      {
        q: "How can I check if my Java is 32-bit or 64-bit?",
        a: "Run `java -version` in a terminal. It must explicitly say `64-Bit Server VM`. If it doesn't say 64-Bit, you are running 32-bit Java.",
      },
    ],
    relatedSlugs: [
      "unsupported-class-version-69-java-25",
      "out-of-memory-java-heap-space",
    ],
  },
  {
    id: "datapack-validation-failed",
    slug: "datapack-validation-registry-failed",
    title: "Failed to Load Datapacks or Unbound Worldgen Registry Values",
    shortTitle: "Datapack / Worldgen Load Failed",
    category: "World & Config",
    loaders: "all",
    priority: 83,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "failed to load datapacks cant proceed with server load",
      "unbound values in registry minecraft",
      "failed to parse datapack minecraft fix",
    ],
    summary:
      "Minecraft aborted world loading because a datapack or biome/structure mod left broken registry references or incompatible JSON files.",
    whyItHappens:
      "Removing a biome/structure mod from an existing world—or installing a datapack made for an older Minecraft pack format (like 1.20 on 1.21/26.4)—breaks worldgen registry validation.",
    sampleSnippet: `[main/WARN]: Failed to load datapacks, can't proceed with server load. You can either fix your datapacks or reset to vanilla with --safeMode
java.lang.IllegalStateException: Unbound values in registry ResourceKey[minecraft:root / minecraft:worldgen/biome]`,
    patterns: [
      /Failed to load datapacks, can't proceed/i,
      /Unbound values in registry/i,
      /Failed to validate datapack/i,
    ],
    extractCulprit: (_log, slice) => extractJarNames(slice),
    fixSteps: [
      "If you just removed a biome, dimension, or structure mod from an existing save, re-add that mod (removing worldgen mods mid-playthrough breaks saved registries).",
      "Check `/world/datapacks` and remove outdated datapacks whose `pack.mcmeta` does not support your current Minecraft version.",
      "To recover vanilla data temporarily, launch once with `--safeMode` (after backing up `/world`).",
    ],
    faq: [
      {
        q: "Why did this happen when I didn't install any datapacks?",
        a: "Modern Forge, NeoForge, and Fabric mods bundle recipes, tags, and biomes as internal datapacks inside their `.jar` files.",
      },
    ],
    relatedSlugs: [
      "corrupted-config-toml-json",
      "fabric-incompatible-mod-set",
      "forge-neoforge-missing-dependency",
    ],
  },
  {
    id: "optifine-modern-mod-conflict",
    slug: "optifine-mod-conflict-sodium-iris",
    title: "OptiFine / OptiFabric Mod Conflict Crash",
    shortTitle: "OptiFine Mod Conflict",
    category: "Graphics & Client",
    loaders: ["forge", "neoforge", "fabric"],
    priority: 87,
    confidence: "high",
    affiliateTrigger: "none",
    seoKeywords: [
      "optifine crash with mods minecraft",
      "optifabric mixin crash fix",
      "replace optifine with sodium iris",
    ],
    summary:
      "OptiFine (or OptiFabric) clashed with modern mods while rewriting Minecraft's rendering classes.",
    whyItHappens:
      "OptiFine is closed-source and overwrites large parts of Minecraft's rendering pipeline directly, breaking almost all modern 1.20+ / 1.21+ / 26.4 content and rendering mods (Create, Flywheel, Twilight Forest, Twilight/biome mods).",
    sampleSnippet: `java.lang.NoSuchMethodError: 'void net.minecraft.client.renderer.block.model.BakedQuad.<init>(int[], int, net.minecraft.core.Direction, net.minecraft.client.renderer.texture.TextureAtlasSprite, boolean, boolean)'
\tat net.optifine.ConnectedTextures.getConnectedTexture(ConnectedTextures.java:192)`,
    patterns: [
      /net\.optifine\./i,
      /optifabric/i,
      /OptiFine_[0-9.]+_HD_U/i,
    ],
    fixSteps: [
      "Remove `OptiFine.jar` (and `OptiFabric.jar` if present) from your `/mods` folder.",
      "For Fabric or NeoForge (1.21+ / 26.4), install **Sodium + Iris Shaders** instead — they deliver higher FPS, full shader support, and far better mod compatibility.",
      "If you need OptiFine resource-pack features (connected textures / custom entity models), add **Continuity** and **EMF + ETF** from Modrinth.",
    ],
    faq: [
      {
        q: "Do my existing shader zip files work with Iris?",
        a: "Yes. Almost all OptiFine shader packs (Complementary, BSL, Bliss, Rethinking Voxels) work directly inside `/shaderpacks` with Iris.",
      },
    ],
    relatedSlugs: [
      "opengl-glfw-graphics-driver",
      "mixin-apply-failed",
      "invalid-dist-dedicated-server",
    ],
  },
  {
    id: "native-gpu-driver-access-violation",
    slug: "exception-access-violation-gpu-driver-dll",
    title: "JVM Native Crash: EXCEPTION_ACCESS_VIOLATION (GPU Driver DLL)",
    shortTitle: "Native GPU Driver Crash (hs_err_pid)",
    category: "Graphics & Client",
    loaders: "all",
    priority: 93,
    confidence: "confirmed",
    affiliateTrigger: "none",
    seoKeywords: [
      "exception_access_violation atio6axx.dll minecraft",
      "nvoglv64.dll minecraft crash fix",
      "hs_err_pid minecraft exit code -1073741819",
    ],
    summary:
      "Java crashed inside a native Windows graphics driver DLL (`atio6axx.dll` for AMD, `nvoglv64.dll` for NVIDIA, or `ig7icd64.dll` for Intel), creating an `hs_err_pid` file.",
    whyItHappens:
      "Corrupted or outdated OpenGL GPU drivers—or laptop integrated graphics hijacking `javaw.exe`—cause a native memory access violation outside Java.",
    sampleSnippet: `# A fatal error has been detected by the Java Runtime Environment:
#  EXCEPTION_ACCESS_VIOLATION (0xc0000005) at pc=0x00007ff9a2143bc0, pid=14820, tid=9104
# Problematic frame:
# C  [atio6axx.dll+0x193bc0]`,
    patterns: [
      /EXCEPTION_ACCESS_VIOLATION/i,
      /Problematic frame:\s*#?\s*C\s*\[(atio6axx|nvoglv64|ig[0-9a-z]+icd64|lwjgl_opengl)/i,
    ],
    extractCulprit: (_log, slice) => {
      const dll = slice.match(/[A-Za-z0-9_-]+\.dll/gi) || [];
      return dedupeClean(dll);
    },
    fixSteps: [
      "Check the problematic `.dll` above: `atio6axx.dll` = AMD Radeon, `nvoglv64.dll` = NVIDIA GeForce, `ig*icd64.dll` = Intel Graphics.",
      "Perform a clean GPU driver install from AMD / NVIDIA / Intel's official site (use DDU or check 'Clean Installation' if updating alone doesn't clear `atio6axx.dll`).",
      "On dual-GPU laptops, open Windows Settings → System → Display → Graphics and force `javaw.exe` onto your dedicated NVIDIA/AMD GPU.",
    ],
    faq: [
      {
        q: "Why didn't Minecraft generate a normal crash-report.txt?",
        a: "Because the crash happened in native C/C++ graphics driver code rather than Java, the JVM writes `hs_err_pidXXXX.log` in the game folder instead.",
      },
    ],
    relatedSlugs: [
      "opengl-glfw-graphics-driver",
      "optifine-mod-conflict-sodium-iris",
    ],
  },
];

export function getRuleBySlug(slug: string): CrashRule | undefined {
  return CRASH_RULES.find((r) => r.slug === slug);
}
