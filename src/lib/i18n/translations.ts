import type { Lang } from "@/components/LanguageProvider";

export interface RuleZhTranslation {
  title: string;
  shortTitle: string;
  category: string;
  summary: string;
  whyItHappens: string;
  fixSteps: string[];
  proTip?: string;
}

export const RULE_ZH: Record<string, RuleZhTranslation> = {
  "java-25-required": {
    title: "Minecraft 26.4 强制需要 Java 25（类文件版本 69.0）",
    shortTitle: "需要升级 Java 25 (MC 26.4)",
    category: "Java 与运行环境",
    summary:
      "你的服务端或客户端正在用旧版 Java（如 Java 21 或 17）启动 Minecraft 26.1–26.4（Deep Freeze），而该版本强制要求 Java 25。",
    whyItHappens:
      "从 Minecraft 26.1 到 26.4 起，官方改用 Java 25 编译（字节码版本 69.0）。旧版 Java（如 Java 21 对应 65.0）无法识别新版格式，启动瞬间就会崩溃。",
    fixSteps: [
      "下载并安装 Eclipse Temurin JDK 25（Adoptium）或 Oracle JDK 25。",
      "如果你用的是面板服（翼龙 Pterodactyl / Bisect / Apex），进入「启动 Startup」页面，把 Docker Java 镜像切为 Java 25。",
      "如果你是本地开服脚本（.bat / .sh），把脚本里的 java 替换成新装的 Java 25 完整路径。",
    ],
    proTip:
      "在 Java 25 下，只要加上 -XX:+UseZGC 就默认开启分代 ZGC，非常契合 16GB 以上的大型模组服。",
  },
  "java-21-or-17-mismatch": {
    title: "Java 版本不匹配（UnsupportedClassVersionError）",
    shortTitle: "Java 版本不匹配",
    category: "Java 与运行环境",
    summary:
      "当前启动游戏使用的 Java 版本太老，无法运行这个 Minecraft 版本或某个较新的 Mod。",
    whyItHappens:
      "不同 MC 版本对应不同 Java：1.18–1.20.4 要 Java 17（61.0），1.20.5–1.21.x 要 Java 21（65.0），26.1–26.4 要 Java 25（69.0）。",
    fixSteps: [
      "看报错里的 class file version 数字：61.0=Java 17，65.0=Java 21，69.0=Java 25。",
      "安装对应版本的 Adoptium Temurin JDK，或在服务器后台启动项里切换对应 Java。",
      "客户端启动器（PCL / HMCL / Prism / CurseForge）在实例设置里指定新版 javaw.exe。",
    ],
  },
  "oom-java-heap-space": {
    title: "内存溢出：Java 堆空间耗尽（OutOfMemoryError）",
    shortTitle: "内存溢出 (Heap Space)",
    category: "内存与性能",
    summary:
      "Minecraft 用光了你分配的全部堆内存（-Xmx），在加载区块、实体或大量 Mod 时被迫崩溃。",
    whyItHappens:
      "模组数量多、视距开太高、或多个玩家同时跑图生成新区块，都会让内存瞬间冲破当前的 -Xmx 上限。",
    fixSteps: [
      "用本网站的「内存计算器」重算所需内存，至少把 -Xmx 提高 2GB 以上。",
      "套用 Aikar's Flags（12GB 及以下）或分代 ZGC（16GB+ 且 Java 21/25），让垃圾回收及时释放旧区块内存。",
      "在 server.properties 里把 view-distance 从 12+ 降到 8–10，并用 Chunky 提前预生成区块。",
    ],
    proTip:
      "面板服（Docker / 翼龙）切记不要把 -Xmx 填满套餐总量，至少留出 1～1.5GB 给系统，否则会被宿主机直接杀进程。",
  },
  "oom-gc-overhead": {
    title: "内存溢出：垃圾回收超时（GC Overhead Limit Exceeded）",
    shortTitle: "垃圾回收超时 (GC Overhead)",
    category: "内存与性能",
    summary:
      "Java 花了超过 98% 的时间拼命清理内存，却连 2% 的空间都腾不出来，触发保护性崩溃。",
    whyItHappens:
      "服务器内存长期卡在 99% 满载状态（通常是分配内存偏小，或某个 Mod 存在内存泄漏）。",
    fixSteps: [
      "把分配内存（-Xmx）调高 2～4GB，给垃圾回收留出缓冲空间。",
      "改用 Aikar's Flags 或分代 ZGC 优化启动参数。",
      "装上 Spark 性能分析插件/Mod，运行 /spark heapsummary 排查是不是某个 Mod 漏内存。",
    ],
  },
  "oom-metaspace": {
    title: "非堆内存溢出（Metaspace / Direct Buffer Memory）",
    shortTitle: "元空间/直接内存溢出",
    category: "内存与性能",
    summary:
      "JVM 的非堆内存（Metaspace 或 Direct Buffer）用光了，常见于 250+ Mod 的大型整合包或启动参数写死了上限。",
    whyItHappens:
      "大整合包会加载数万个类到 Metaspace（位于 -Xmx 之外）。如果脚本里写了 -XX:MaxMetaspaceSize=256M 或容器没留缓冲空间就会崩。",
    fixSteps: [
      "删掉启动脚本里的 -XX:MaxMetaspaceSize=... 和 -XX:MaxDirectMemorySize=... 限制参数。",
      "在面板服上把 -Xmx 稍微调低 1GB，给容器里的非堆内存腾出空间。",
      "如果 250+ 模组套餐本身太紧，升级一档服务器内存。",
    ],
  },
  "invalid-dist-dedicated-server": {
    title: "纯客户端 Mod 误装进服务端（Invalid Dist）",
    shortTitle: "客户端 Mod 误装服务端",
    category: "服务端专属雷区",
    summary:
      "你把只能在玩家电脑上运行的画质/光影/界面 Mod（如 Sodium、Iris、Oculus、小地图等）错塞进了服务端的 /mods 文件夹。",
    whyItHappens:
      "独立服务端没有显示器、界面和渲染引擎，遇到客户端专属 Mod 就会直接报 Invalid dist DEDICATED_SERVER 并中止启动。",
    fixSteps: [
      "把上面提取出的罪魁祸首 .jar 文件从「服务端」的 /mods 文件夹删掉（玩家自己电脑上可以保留！）。",
      "顺手检查服务端 /mods 里有没有 Sodium、Iris、Oculus、Rubidium、Embeddium、小地图等纯视觉 Mod，一并移出服务端。",
      "重启服务端即可，玩家依然可以带着光影和画质 Mod 正常进服。",
    ],
  },
  "client-class-not-found-server": {
    title: "服务端缺少客户端渲染类（NoClassDefFoundError）",
    shortTitle: "服务端缺客户端渲染类",
    category: "服务端专属雷区",
    summary:
      "某个 Mod 在服务端强行调用了客户端画面/渲染类（net/minecraft/client/...），导致服务端崩溃。",
    whyItHappens:
      "通常是把纯客户端 Mod 误放进了服务端，或者该 Mod 作者漏做了服务端环境隔离判断。",
    fixSteps: [
      "根据报错堆栈定位到罪魁祸首 Mod，把它从服务端 /mods 文件夹移出。",
      "如果它不是纯画质 Mod，去 Modrinth 或 CurseForge 检查是否有修复服务端崩溃的更新版本。",
      "重启服务端验证启动是否正常。",
    ],
  },
  "fabric-incompatible-mod-set": {
    title: "Fabric 模组不兼容或缺少前置（Incompatible Mod Set）",
    shortTitle: "Fabric 模组不兼容/缺前置",
    category: "模组与依赖冲突",
    summary:
      "Fabric 加载器启动前检测到缺少前置库（最常见是 Fabric API）、Mod 版本和 MC 版本对不上，或两个 Mod 互相冲突。",
    whyItHappens:
      "Fabric 每次启动都会严格核对每个 Mod 的版本要求。升级到 MC 26.4 时没同步更新 Fabric API 是最常见原因。",
    fixSteps: [
      "看报错里 Incompatible mod set! 下面列出的每一行，Fabric 已经明确写出了缺哪个库或哪个 Mod 版本不对。",
      "确认你的 /mods 文件夹里装了和当前 MC 版本完全一致的 Fabric API。",
      "如果提示两个 Mod 互斥（breaks），删掉其中之一即可。",
    ],
  },
  "forge-neoforge-missing-dependency": {
    title: "Forge / NeoForge 缺少前置依赖（ModLoadingException）",
    shortTitle: "Forge/NeoForge 缺前置依赖",
    category: "模组与依赖冲突",
    summary:
      "某个 Forge 或 NeoForge 模组缺少必须的前置库（如 GeckoLib、Architectury、Cloth Config），或加载器版本不匹配。",
    whyItHappens:
      "很多模组依赖共享前置库才能运行；另外 MC 1.21+ / 26.4 之后 Forge 和 NeoForge 互不兼容，混装也会直接报错。",
    fixSteps: [
      "查看报错中的 Mod ID（缺少的库）和 Requested by（谁需要它）。",
      "去 Modrinth / CurseForge 下载完全匹配你 MC 版本和加载器（别把 Forge 版装到 NeoForge）的前置库。",
      "放进 /mods 文件夹后重启游戏或服务器。",
    ],
  },
  "duplicate-mods": {
    title: "重复安装了同一个 Mod（Duplicate Mods Found）",
    shortTitle: "重复安装了同一个 Mod",
    category: "模组与依赖冲突",
    summary:
      "你的 /mods 文件夹里同时存在同一个 Mod 的两个版本（或重复副本）。",
    whyItHappens:
      "手动更新 Mod 或直接把新整合包覆盖解压到旧目录时，旧版 .jar 没删干净就会和新版打架。",
    fixSteps: [
      "打开 /mods 文件夹，按名称排序。",
      "搜索上面提取出来的重复 Mod 名称，删掉版本号较老的那一个 .jar，只留最新的一份。",
      "重启游戏或服务端。",
    ],
  },
  "mixin-apply-failed": {
    title: "Mixin 注入冲突（MixinApplyError / MixinTransformerError）",
    shortTitle: "Mixin 底层注入冲突",
    category: "模组与依赖冲突",
    summary:
      "两个 Mod 同时修改了游戏底层的同一段代码（Mixin 冲突），或某个 Mod 还没适配你当前的 MC 版本。",
    whyItHappens:
      "性能优化 Mod（Lithium、Sodium、ModernFix 等）和大型玩法 Mod 经常通过 Mixin 改写游戏底层逻辑，版本一更新最容易撞车。",
    fixSteps: [
      "先检查上面提取出的嫌疑 Mod（尤其是优化类 Mod 或你刚刚新加的 Mod）。",
      "把嫌疑 Mod 和加载器（Fabric / NeoForge）都更新到最新补丁版本。",
      "如果还崩，先暂时把嫌疑 Mod 移出 /mods 验证，或复制下方的脱敏求助卡发给 Mod 作者排查。",
    ],
  },
  "server-watchdog-timeout": {
    title: "服务器看门狗超时强制关服（单 Tick 超过 60 秒）",
    shortTitle: "Watchdog 卡死超时 (CPU)",
    category: "内存与性能",
    summary:
      "服务器主线程卡死超过 60 秒没有响应，自带的 Watchdog 看门狗判定死机并强行关闭了服务器。",
    whyItHappens:
      "通常是 CPU 单核性能扛不住（超大型刷怪塔、高频红石、实体过多、多人同时跑图）或严重 GC 卡顿导致的。",
    fixSteps: [
      "装上 Spark 分析器，运行 /spark profiler --timeout 60 找出到底是哪个区块、实体或 Mod 把主线程卡死了。",
      "清理堆积的掉落物、超大刷怪农场或过多的强加载区块（Chunk Loaders）。",
      "不要长期设置 max-tick-time=-1 来掩耳盗铃；如果 CPU 长期跑满 100%，需要换单核主频更高的服务器。",
    ],
    proTip:
      "Minecraft 的主循环高度吃 CPU 单核主频（GHz），高频核心比核心数量重要得多。",
  },
  "ticking-entity": {
    title: "实体坏档崩溃（Ticking Entity）",
    shortTitle: "Ticking Entity 实体坏档",
    category: "存档与配置文件",
    summary:
      "世界里某个生物、村民或掉落物的数据损坏，只要有玩家靠近那个坐标服务器就会立刻崩溃。",
    whyItHappens:
      "模组更新或异常断电可能导致单个实体的 AI/NBT 数据错乱。",
    fixSteps: [
      "动手前立刻先备份整个 /world 存档文件夹！",
      "如果是 Forge/NeoForge，打开 config/neoforge-server.toml（或 forge-server.toml），临时把 removeErroringEntities = true，启动一次自动清理后再改回 false。",
      "也可以记住上面提取出的实体名称与坐标，用 Amulet Editor 或 MCA Selector 精准删掉那一个实体。",
    ],
  },
  "ticking-block-entity": {
    title: "方块实体坏档崩溃（Ticking Block Entity）",
    shortTitle: "Ticking Block Entity 方块坏档",
    category: "存档与配置文件",
    summary:
      "某个带逻辑的方块（模组机器、箱子、漏斗、管道等）在更新时报错，导致加载该区块即崩服。",
    whyItHappens:
      "模组机器、物流管道或存储网络在突然断电或更新 Mod 后容易出现方块 NBT 数据损坏。",
    fixSteps: [
      "先备份 /world 存档。",
      "Forge/NeoForge 可在 serverconfig 里临时开启 removeErroringBlockEntities = true，重启一次自动清除坏方块后再关闭。",
      "Fabric/原版可用 Amulet Editor 跳到报错里的方块坐标，把该坐标替换成空气（Air）。",
    ],
  },
  "session-lock": {
    title: "存档被占用锁定（SessionLock Exception）",
    shortTitle: "存档 session.lock 被占用",
    category: "存档与配置文件",
    summary:
      "另一个 Minecraft 进程还在后台占着这个存档，或上次崩溃残留了 session.lock 锁文件。",
    whyItHappens:
      "同一个存档目录被同时启动了两个服务端，或上次强制关机没来得及释放锁。",
    fixSteps: [
      "打开任务管理器（Windows）或执行 ps aux | grep java（Linux），彻底结束残留的后台 Java 进程。",
      "确认没有后台服务器在跑之后，删掉 /world 文件夹里的 session.lock 文件。",
      "重新正常启动服务器。",
    ],
  },
  "port-bind-failed": {
    title: "端口绑定失败（FAILED TO BIND TO PORT）",
    shortTitle: "端口被占用/绑定失败",
    category: "服务端专属雷区",
    summary:
      "25565 端口已经被另一个程序占用，或者 server.properties 里的 server-ip 填错了。",
    whyItHappens:
      "最常见原因是旧服务器没关干净还在占端口，或者新手把自己的公网 IP 填进了 server-ip=（其实这里应该留空）。",
    fixSteps: [
      "打开 server.properties，确保 server-ip= 等号后面完全留空！",
      "关掉后台重复运行的 Java 进程，或直接重启机器释放端口。",
      "如果确实要在同一台机器开两个服，把第二个服的 server-port= 改成 25566 等其他端口。",
    ],
  },
  "eula-not-accepted": {
    title: "未同意 Minecraft 最终用户协议（EULA）",
    shortTitle: "未同意 EULA 协议",
    category: "服务端专属雷区",
    summary:
      "首次开服时系统自动生成了 eula.txt 且默认是 false，必须手动改成 true 才能启动。",
    whyItHappens:
      "Mojang 规定所有开服必须手动把 eula.txt 里的 eula=false 改为 eula=true。",
    fixSteps: [
      "用记事本打开服务端根目录下的 eula.txt。",
      "把 eula=false 改成 eula=true 并保存。",
      "重新启动服务器即可。",
    ],
  },
  "corrupted-config-file": {
    title: "配置文件损坏或语法错误（TOML / JSON）",
    shortTitle: "配置文件损坏 (TOML/JSON)",
    category: "存档与配置文件",
    summary:
      "某个 Mod 的 .toml 或 .json 配置文件内容损坏（常见为 0KB 空文件）或手改时漏了引号/逗号。",
    whyItHappens:
      "电脑突然断电、磁盘写满或手动改配置时写错语法，导致配置解析器拒绝启动。",
    fixSteps: [
      "看报错里点名的 .toml / .json 文件名，或者去 /config 和 /world/serverconfig 里找体积为 0KB 的损坏文件。",
      "删掉（或移走）这个损坏的配置文件，重启时 Mod 会自动重新生成一份干净的默认配置。",
      "如果是自己手动修改导致的，检查引号、括号和逗号是否配对。",
    ],
  },
  "opengl-glfw-driver": {
    title: "显卡驱动不支持 OpenGL（GLFW Error 65542）",
    shortTitle: "GLFW / OpenGL 显卡驱动报错",
    category: "显卡与客户端",
    summary:
      "当前显卡驱动不支持 Minecraft 所需的 OpenGL 版本，或笔记本把游戏分配给了核显/基础显示驱动。",
    whyItHappens:
      "显卡驱动过旧、Windows 更新覆盖了官方驱动，或在远程桌面（RDP）下直接启动客户端都会报此错。",
    fixSteps: [
      "去 NVIDIA / AMD / Intel 官网下载安装最新官方显卡驱动（不要只靠 Windows 自动更新）。",
      "Windows 笔记本在「设置 → 系统 → 屏幕 → 图形」里添加 javaw.exe，设为「高性能独立显卡」。",
      "不要通过 Windows 远程桌面（RDP）启动 MC 客户端。",
    ],
  },
  "paper-plugin-error": {
    title: "Paper / Spigot 插件加载或 API 版本报错",
    shortTitle: "Paper / Spigot 插件报错",
    category: "模组与依赖冲突",
    summary:
      "某个插件不支持当前 Paper/Purpur 的 MC 版本（如 26.4），或缺少前置插件（如 Vault、ProtocolLib）。",
    whyItHappens:
      "服务器升级大版本后，老插件声明的 api-version 过旧或调用了已改动的接口。",
    fixSteps: [
      "根据报错里的插件名，去 Modrinth / Hangar / SpigotMC 更新到支持当前版本的新构建。",
      "如果提示 UnknownDependencyException，把缺失的前置插件（如 Vault、PlaceholderAPI）装进 /plugins。",
      "完整重启服务器——切勿使用 /reload 热重载，极易导致内存泄漏和插件崩坏。",
    ],
  },
  "region-chunk-corruption": {
    title: "区块或区域存档损坏（EOFException / ZLIB）",
    shortTitle: "区块存档损坏 (.mca)",
    category: "存档与配置文件",
    summary:
      "世界存档里的某个 .mca 区域文件因突然断电或磁盘写满而损坏，玩家靠近该区域就会崩服。",
    whyItHappens:
      "MC 使用 ZLIB 压缩保存区块数据（/world/region/r.X.Z.mca），保存中途崩溃或硬盘满了会留下半截损坏数据。",
    fixSteps: [
      "动手前先完整备份整个 /world 存档目录。",
      "先检查服务器或电脑剩余磁盘空间，硬盘写满是造成 .mca 坏档的首要原因。",
      "用 MCA Selector 打开存档定位并只删除损坏的那一个 16×16 区块，让游戏重新生成该区块即可。",
    ],
  },
  "invalid-heap-32bit-java": {
    title: "最大堆内存参数无效或误装 32 位 Java",
    shortTitle: "-Xmx 参数错误 / 32位 Java",
    category: "Java 与运行环境",
    summary:
      "Java 在启动前直接拒绝了 -Xmx 内存参数：通常是参数格式写错，或误装了最多只支持约 1.5GB 的 32 位 Java。",
    whyItHappens:
      "32 位（x86）Java 无法分配超过约 2GB 内存；或者启动脚本里把 -Xmx8G 误写成了带空格的 -Xmx 8G 或 -Xmx8GB。",
    fixSteps: [
      "检查 -Xmx 参数格式：中间不能有空格，结尾只能用 G 或 M（正确：-Xmx8G 或 -Xmx8192M）。",
      "卸载 32 位 Java，重装 64 位（x64）Adoptium Temurin JDK（MC 26.4 装 Java 25，1.21.x 装 Java 21）。",
      "确认机器剩余可用物理内存大于 -Xmx 设定的数值。",
    ],
  },
  "datapack-validation-failed": {
    title: "数据包或世界生成注册表校验失败（Datapack Failed）",
    shortTitle: "数据包 / 地形注册表损坏",
    category: "存档与配置文件",
    summary:
      "某个数据包或地形/群系 Mod 存在版本不兼容或残留注册表引用，导致存档无法加载。",
    whyItHappens:
      "中途从旧存档删掉了群系/维度类 Mod，或者放入了旧版本格式的数据包，都会触发 Unbound values in registry。",
    fixSteps: [
      "如果你刚从旧存档里删掉了某个地形/群系/结构 Mod，把它重新装回去即可恢复进档。",
      "检查 /world/datapacks 目录，移走不支持当前 MC 版本的旧数据包。",
      "备份存档后，可临时加上 --safeMode 参数启动以跳过损坏的数据包。",
    ],
  },
  "optifine-modern-mod-conflict": {
    title: "OptiFine（高清修复）与现代模组冲突崩溃",
    shortTitle: "OptiFine 模组冲突",
    category: "显卡与客户端",
    summary:
      "OptiFine（或 OptiFabric）改写底层渲染类时与其他现代模组发生冲突。",
    whyItHappens:
      "OptiFine 闭源且大面积覆盖原版渲染代码，在 1.20+ / 1.21+ / 26.4 中与机械动力（Create）、Flywheel 等绝大多数模组不兼容。",
    fixSteps: [
      "从 /mods 文件夹移出 OptiFine.jar（及 OptiFabric.jar）。",
      "改用现代替代组合：Fabric / NeoForge 安装 Sodium + Iris Shaders（帧率更高、支持全部主流光影且兼容性好）。",
      "若需要连接纹理或自定义实体模型，可在 Modrinth 补装 Continuity 与 EMF + ETF。",
    ],
  },
  "native-gpu-driver-access-violation": {
    title: "显卡驱动底层崩溃（EXCEPTION_ACCESS_VIOLATION / hs_err_pid）",
    shortTitle: "显卡驱动 DLL 崩溃",
    category: "显卡与客户端",
    summary:
      "Java 在调用 Windows 显卡驱动底层 DLL（AMD 的 atio6axx.dll、NVIDIA 的 nvoglv64.dll 或 Intel 核显驱动）时发生内存访问违规。",
    whyItHappens:
      "OpenGL 显卡驱动损坏/过旧，或双显卡笔记本把 javaw.exe 分配给了有问题的核显驱动。",
    fixSteps: [
      "对照报错里的 DLL 名称：atio6axx.dll 为 AMD 显卡，nvoglv64.dll 为 NVIDIA 显卡，ig*icd64.dll 为 Intel 核显。",
      "去显卡官网下载最新驱动并勾选「清洁安装」（AMD 顽固报 atio6axx.dll 时建议用 DDU 卸载旧驱动后重装）。",
      "双显卡笔记本在「Windows 设置 → 系统 → 屏幕 → 图形」中把 javaw.exe 强制指定为高性能独显。",
    ],
  },
};

export const UI_TEXT = {
  en: {
    nav: {
      analyzer: "Crash Analyzer",
      calculator: "RAM Calculator",
      guides: "Error Guides",
      localBadge: "100% Local",
    },
    home: {
      badge: 'Updated for Minecraft 26.4 "Deep Freeze" (Java 25)',
      h1Prefix: "Fix Minecraft Crashes & Size Server RAM ",
      h1Accent: "in Seconds",
      subtitle:
        "Drop your crash-report.txt or latest.log to pinpoint culprit mods, copy a sanitized Discord help card, or calculate honest server RAM with Aikar's & ZGC startup flags.",
      trust1: "100% Browser Local",
      trust2: "Fabric · NeoForge · Forge · Paper",
      trust3: "Free Forever · No Sign-up",
      tabCrash: "Crash Log Analyzer",
      tabRam: "Server RAM & Flags Calculator",
      featuredTitle: "Most Frequent Minecraft Crash Guides",
      featuredSub:
        "Browse step-by-step fixes for 20+ fatal server & modded client errors.",
      browseAll: "Browse All 20 Guides",
      faqTitle: "Frequently Asked Questions",
    },
    analyzer: {
      pasteBtn: "Paste Log",
      uploadBtn: "Upload .log/.txt",
      clearBtn: "Clear",
      placeholder:
        "Drag & drop your crash-report.txt or latest.log here — or press Ctrl+V to paste any Minecraft / mclo.gs error text. Runs 100% locally in your browser...",
      tryDemo: "Try Demo:",
      privacyNote: "Private & Offline-Safe · Zero Upload",
      quickLookup: "Quick-Lookup Common Errors",
      viewAll20: "View all 20 error guides →",
      confirmed: "Confirmed Root Cause",
      highConf: "High Confidence",
      suspected: "Suspected Cause",
      fullGuide: "Full Guide",
      matchedSig: "Matched Crash Signature",
      copyLine: "Copy Line",
      culpritHeader: "Culprit Mod / File Extracted (Click to Copy Filename)",
      howToFix: "How to Fix (Step-by-Step)",
      autoFlags: "Recommended Startup Command (Auto-Adjusted RAM + Flags)",
      copyCmd: "Copy Startup Command",
      unlistedTitle: "Unlisted / Custom Crash Detected",
      unlistedDesc:
        "This log didn't match one of our 20 standard fatal signatures (or it may be a custom mod bug). We extracted your sanitized environment & core error lines below so you can paste a clean summary into Discord or Reddit without exposing your PC username or IP.",
      secondaryTitle: "Secondary Warnings Also Found",
      viewFix: "View Fix →",
      discordTitle: "Sanitized Discord / Reddit Help Card",
      ipsHidden: "IPs & Usernames Hidden",
      copyDiscord: "Copy for Discord / Reddit",
      copiedDiscord: "Help Card Copied!",
      sanitizedPrefix: "Sanitized",
    },
    calculator: {
      step1: "1. Minecraft Version",
      step2: "2. Server Software / Mod Loader",
      step3: "3. Concurrent Online Players",
      step4: "4. Number of",
      step5: "5. World & Gameplay Workload",
      playersUnit: "players",
      playerUnit: "player",
      toggleViewTitle: "High View Distance",
      toggleViewDesc: "12+ chunks loaded",
      togglePreGenTitle: "Pre-Gen World",
      togglePreGenDesc: "Using Chunky (-spikes)",
      toggleRedstoneTitle: "Heavy Redstone",
      toggleRedstoneDesc: "Auto farms / contraptions",
      recHeader: "Recommended Allocation",
      requiresJava: "Requires Java",
      minBoot: "Minimum Boot",
      tightHeadroom: "Tight headroom",
      sweetSpot: "Smooth Sweet Spot",
      lagFreeTarget: "Lag-free target",
      breakdownTitle: "Honest RAM Breakdown",
      flagsTitle: "Optimized JVM Startup Command",
      copyFlags: "Copy Startup Flags",
      copiedFlags: "Flags Copied!",
      overheadLabelPrefix: "Reserve container/OS headroom (sets",
      overheadLabelSuffix: "to prevent Pterodactyl / Docker OOM-kills)",
      bestPractice: "Admincraft Best Practice",
      sparkTip: "Tip: Verify real tick times in-game using the /spark health profiler mod/plugin.",
    },
    footer: {
      desc: "Free, 100% browser-based Minecraft crash log analyzer and server RAM calculator. Updated for Minecraft 26.4 (Deep Freeze) & Java 25.",
      privacy: "Zero server uploads. All log parsing & sanitization runs locally in your browser.",
      tools: "Tools",
      popular: "Popular Fixes",
      disclaimer1:
        "Not an official Minecraft product. Not approved by or associated with Mojang AB or Microsoft.",
      disclaimer2:
        "Some hosting recommendations may include affiliate links at no extra cost to you.",
    },
  },
  zh: {
    nav: {
      analyzer: "崩溃日志体检",
      calculator: "开服内存计算",
      guides: "20大报错库",
      localBadge: "100% 本地运行",
    },
    home: {
      badge: "已适配 Minecraft 26.4「Deep Freeze」冬季更新（Java 25）",
      h1Prefix: "秒查 Minecraft 崩溃日志 & ",
      h1Accent: "精准算开服内存",
      subtitle:
        "拖入或粘贴 crash-report.txt / latest.log，1 秒揪出罪魁祸首 Mod、一键复制脱敏 Discord 求助卡；顺手算清开服内存并生成 Aikar / ZGC 启动参数。",
      trust1: "纯浏览器本地解析（零上传）",
      trust2: "支持 Fabric · NeoForge · Forge · Paper",
      trust3: "永久免费 · 免登录",
      tabCrash: "崩溃日志极速体检器",
      tabRam: "开服内存 & 启动参数计算器",
      featuredTitle: "最高频 Minecraft 崩溃修复指南",
      featuredSub: "内置 20+ 类服务端与模组客户端致命报错的 1-2-3 步人话修法。",
      browseAll: "查看全部 20 篇排错指南",
      faqTitle: "常见问题（FAQ）",
    },
    analyzer: {
      pasteBtn: "一键粘贴日志",
      uploadBtn: "上传 .log / .txt",
      clearBtn: "清空",
      placeholder:
        "把 crash-report.txt 或 latest.log 直接拖进这里，或者按 Ctrl+V 粘贴任意报错日志（支持 mclo.gs 文本）。100% 在本地浏览器运行，绝不上传服务器...",
      tryDemo: "点此试玩示例:",
      privacyNote: "纯本地隐私保护 · 绝不上传日志",
      quickLookup: "常见报错一键速查",
      viewAll20: "查看全部 20 篇报错指南 →",
      confirmed: "已确诊根因",
      highConf: "高度疑似",
      suspected: "重点嫌疑",
      fullGuide: "完整排错页",
      matchedSig: "命中的核心报错行",
      copyLine: "复制报错行",
      culpritHeader: "已提取罪魁祸首 Mod / 文件名（点击即可复制）",
      howToFix: "1-2-3 修复步骤",
      autoFlags: "已自动生成扩容后的优化启动命令",
      copyCmd: "复制启动命令",
      unlistedTitle: "检测到生僻/自定义报错",
      unlistedDesc:
        "这条日志未命中内置的 20 条常规致命特征（可能是冷门 Mod 的独立 Bug）。我们已自动帮你提取了版本环境、核心报错行，并隐藏了本地电脑用户名和 IP，直接复制下方求助卡发去 Discord/Reddit 即可。",
      secondaryTitle: "同时发现的次要警告",
      viewFix: "查看修法 →",
      discordTitle: "一键脱敏 Discord / Reddit 求助卡",
      ipsHidden: "已自动隐藏 IP 与用户名",
      copyDiscord: "一键复制求助卡",
      copiedDiscord: "已复制求助卡！",
      sanitizedPrefix: "已脱敏",
    },
    calculator: {
      step1: "1. 选择 Minecraft 版本",
      step2: "2. 服务端核心 / 模组加载器",
      step3: "3. 预计同时在线人数",
      step4: "4. 模组 / 插件数量：",
      step5: "5. 进阶场景开关",
      playersUnit: "人",
      playerUnit: "人",
      toggleViewTitle: "高视距 (12+ 区块)",
      toggleViewDesc: "区块内存按平方增加",
      togglePreGenTitle: "已预生成世界",
      togglePreGenDesc: "用 Chunky 预跑图降波动",
      toggleRedstoneTitle: "高频红石 / 生电机器",
      toggleRedstoneDesc: "大型农场与自动化装置",
      recHeader: "推荐内存配置",
      requiresJava: "需要 Java",
      minBoot: "最低能跑档",
      tightHeadroom: "勉强够用、缓冲较紧",
      sweetSpot: "推荐流畅档",
      lagFreeTarget: "高性价比流畅区间",
      breakdownTitle: "透明内存账单明细",
      flagsTitle: "最佳优化 JVM 启动命令",
      copyFlags: "一键复制启动参数",
      copiedFlags: "已复制参数！",
      overheadLabelPrefix: "自动预留容器/系统内存缓冲（将最大堆设为",
      overheadLabelSuffix: "防止翼龙面板/Docker 强杀进程）",
      bestPractice: "老服主防崩技巧",
      sparkTip: "提示：开服后可用 /spark health 实时查看真实 TPS 与垃圾回收耗时。",
    },
    footer: {
      desc: "免费、纯前端本地运行的 Minecraft 崩溃日志体检器与开服内存计算器，已适配 MC 26.4（Deep Freeze）与 Java 25。",
      privacy: "零服务器上传：所有日志解析与隐私脱敏均在你的浏览器本地完成。",
      tools: "核心工具",
      popular: "高频排错指南",
      disclaimer1: "非 Minecraft 官方产品，与 Mojang AB 或 Microsoft 无隶属关系。",
      disclaimer2: "部分主机推荐包含返佣推广链接，不影响你正常购买价格。",
    },
  },
} as const;

export function getUiText(lang: Lang) {
  return lang === "zh" || lang === "zh-TW" ? UI_TEXT.zh : UI_TEXT.en;
}

export function getDemoLabel(id: string, lang: Lang, fallback: string): string {
  if (lang === "en") return fallback;
  const map: Record<string, string> = {
    "mc-26-4-java-25": "MC 26.4 缺 Java 25 报错",
    "client-mod-server": "客户端 Mod 误装服务端",
    "oom-heap-space": "内存爆了 (OOM 溢出)",
  };
  return map[id] || fallback;
}
