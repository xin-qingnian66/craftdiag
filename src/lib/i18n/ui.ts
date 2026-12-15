import type { Lang } from "@/components/LanguageProvider";
import type { ServerCore } from "@/lib/ram/calculator";

export interface UiBundle {
  privacyBadge: string;
  nav: {
    analyzer: string;
    modDiff: string;
    modFinder: string;
    calculator: string;
    guides: string;
  };
  home: {
    title: string;
    subtitle: string;
    tabCrash: string;
    tabDiff: string;
    tabMods: string;
    tabRam: string;
    commonFixes: string;
    allGuides: string;
  };
  analyzer: {
    paste: string;
    upload: string;
    placeholder: string;
    demo: string;
    fullGuide: string;
    copyLine: string;
    culprit: string;
    copied: string;
    adjustedCmd: string;
    copyCmd: string;
    unlisted: string;
    discordTitle: string;
    copyDiscord: string;
    copiedDiscord: string;
    largeFileLoaded: string;
    silentTitle: string;
    silentFiltered: string;
    renderGroup: string;
    mixinGroup: string;
    skippedGroup: string;
    otherGroup: string;
    visualModsFlagged: string;
    demoLabels: Record<string, string>;
  };
  modDiff: {
    beforeTitle: string;
    afterTitle: string;
    dropHint: string;
    selectFiles: string;
    loadDemo: string;
    clear: string;
    added: string;
    updated: string;
    removed: string;
    unchanged: string;
    renderRisks: string;
    renderTag: string;
    engineTag: string;
    filterAll: string;
    filterRender: string;
    bisectTitle: string;
    bisectDesc: string;
    startAdded: string;
    startRender: string;
    startAll: string;
    stepOf: string;
    testHalf: string;
    holdOutHalf: string;
    bugStillHere: string;
    bugGone: string;
    undo: string;
    reset: string;
    culpritFound: string;
    copyList: string;
  };
  modFinder: {
    dropHint: string;
    selectBtn: string;
    invalidFile: string;
    ver: string;
    searchPlaceholder: string;
    searchBtn: string;
    compatible: string;
    searching: string;
    noBuilds: string;
    apiError: string;
    clientOnly: string;
    getJar: string;
    download: string;
    noFile: string;
    needs: string;
    demoLabels: [string, string];
  };
  calculator: {
    mcVersion: string;
    serverCore: string;
    players: string;
    playersUnit: string;
    minBoot: string;
    sweetSpot: string;
    highView: string;
    preGen: string;
    redstone: string;
    headroom: string;
    copyFlags: string;
    copiedFlags: string;
    cores: Record<ServerCore, { label: string; unit: string }>;
  };
  affiliate: {
    cpuTitle: (ver: string) => string;
    ramTitle: (gb: number, ver: string) => string;
    cta: (gb: number) => string;
    partnerNote: string;
  };
  footer: {
    local: string;
    index: string;
    disclaimer: string;
  };
}

export const UI_BUNDLES: Record<Lang, UiBundle> = {
  en: {
    privacyBadge: "Local only · Never uploaded",
    nav: {
      analyzer: "Logs",
      modDiff: "Mod Diff",
      modFinder: "Mod Finder",
      calculator: "RAM",
      guides: "Guides",
    },
    home: {
      title: "Minecraft Log Analyzer, Mod Diff & RAM Calculator",
      subtitle: "MC 26.4 (Java 25) · Fabric, NeoForge, Forge & Paper",
      tabCrash: "Log Analyzer",
      tabDiff: "Mod Diff",
      tabMods: "Mod Finder",
      tabRam: "RAM & Flags",
      commonFixes: "Common Crash Fixes",
      allGuides: "All 20 guides →",
    },
    analyzer: {
      paste: "Paste",
      upload: "Upload",
      placeholder: "Drop crash-report.txt, latest.log, or debug.log — or paste text...",
      demo: "Demo:",
      fullGuide: "Guide",
      copyLine: "Copy",
      culprit: "Related file (click to copy):",
      copied: "Copied",
      adjustedCmd: "Adjusted Startup Command",
      copyCmd: "Copy",
      unlisted: "No standard crash rule matched. Use the sanitized summary below.",
      discordTitle: "Sanitized Summary (IPs & paths stripped)",
      copyDiscord: "Copy Summary",
      copiedDiscord: "Copied",
      largeFileLoaded: "Scanned locally in memory (preview hidden for large file)",
      silentTitle: "Log Warnings Found (No Crash Report)",
      silentFiltered: "info lines filtered",
      renderGroup: "Render / Shader / OpenGL",
      mixinGroup: "Mixin Warnings",
      skippedGroup: "Skipped Mods / Datapacks",
      otherGroup: "Other [ERROR] Lines",
      visualModsFlagged: "Related visual/render mods:",
      demoLabels: {
        "mc-26-4-java-25": "MC 26.4 Java 25",
        "client-mod-server": "Client Mod on Server",
        "oom-heap-space": "Out of Memory",
        "silent-render-latest-log": "Render Warning (latest.log)",
      },
    },
    modDiff: {
      beforeTitle: "Before (Optional)",
      afterTitle: "After (Current)",
      dropHint: "Drop /mods folder, .jar files, or latest.log",
      selectFiles: "Select .jar / .log",
      loadDemo: "Demo",
      clear: "Clear",
      added: "Added",
      updated: "Updated",
      removed: "Removed",
      unchanged: "Unchanged",
      renderRisks: "Render",
      renderTag: "Render / Shader",
      engineTag: "Engine",
      filterAll: "All",
      filterRender: "Render Only",
      bisectTitle: "50/50 Mod Split",
      bisectDesc: "Move the gray list out of /mods, launch Minecraft, and pick the result below.",
      startAdded: "Test Added",
      startRender: "Test Render First",
      startAll: "Test All",
      stepOf: "Round",
      testHalf: "Keep in /mods",
      holdOutHalf: "Move out temporarily",
      bugStillHere: "Bug still happens (Left half)",
      bugGone: "Bug is gone (Right half)",
      undo: "Back",
      reset: "Reset",
      culpritFound: "Isolated Mod",
      copyList: "Copy",
    },
    modFinder: {
      dropHint: "Drop world folder or level.dat to auto-detect version",
      selectBtn: "Select level.dat",
      invalidFile: "Invalid file. Drop a Minecraft level.dat or world folder.",
      ver: "Ver",
      searchPlaceholder: "Search compatible mods...",
      searchBtn: "Search",
      compatible: "compatible",
      searching: "Searching...",
      noBuilds: "No matching builds found for this version.",
      apiError: "Modrinth API request failed.",
      clientOnly: "Client-Only",
      getJar: "Get .jar",
      download: "Download",
      noFile: "No direct file",
      needs: "Needs:",
      demoLabels: ["1.21.4 Fabric", "1.20.1 Forge"],
    },
    calculator: {
      mcVersion: "MC Version",
      serverCore: "Server Core",
      players: "Players",
      playersUnit: "",
      minBoot: "Minimum",
      sweetSpot: "Recommended",
      highView: "High View (12+)",
      preGen: "Pre-Gen World",
      redstone: "Heavy Redstone",
      headroom: "Container headroom",
      copyFlags: "Copy Flags",
      copiedFlags: "Copied!",
      cores: {
        vanilla: { label: "Vanilla", unit: "Datapacks" },
        paper: { label: "Paper / Purpur", unit: "Plugins" },
        fabric: { label: "Fabric", unit: "Mods" },
        neoforge: { label: "NeoForge / Forge", unit: "Mods" },
        "heavy-modpack": { label: "Heavy Modpack", unit: "Mods" },
      },
    },
    affiliate: {
      cpuTitle: (v) => `Need higher single-core CPU for MC ${v}?`,
      ramTitle: (gb, v) => `Recommended: ${gb}GB MC ${v} Server`,
      cta: (gb) => `Launch ${gb}GB Server`,
      partnerNote: "Partner link",
    },
    footer: {
      local: "100% local in browser",
      index: "Error Index",
      disclaimer: "Not affiliated with Mojang AB or Microsoft.",
    },
  },

  zh: {
    privacyBadge: "本地解析 · 不上传文件",
    nav: {
      analyzer: "日志分析",
      modDiff: "Mod对比",
      modFinder: "存档下Mod",
      calculator: "内存计算",
      guides: "报错库",
    },
    home: {
      title: "Minecraft 日志分析 · Mod 对比 · 内存计算",
      subtitle: "MC 26.4 (Java 25) · Fabric / NeoForge / Forge / Paper",
      tabCrash: "日志分析",
      tabDiff: "Mod 对比",
      tabMods: "存档下 Mod",
      tabRam: "内存计算",
      commonFixes: "常见报错",
      allGuides: "全部 20 项 →",
    },
    analyzer: {
      paste: "粘贴",
      upload: "上传",
      placeholder: "拖入 crash-report.txt、latest.log 或 debug.log，或直接粘贴...",
      demo: "示例：",
      fullGuide: "详情",
      copyLine: "复制",
      culprit: "涉及文件（点击复制）：",
      copied: "已复制",
      adjustedCmd: "调整后的启动参数",
      copyCmd: "复制",
      unlisted: "未匹配到常见崩溃规则，可复制下方去隐私摘要提问。",
      discordTitle: "求助摘要（已去路径和 IP）",
      copyDiscord: "复制摘要",
      copiedDiscord: "已复制",
      largeFileLoaded: "已在本地扫描完毕（大文件已隐藏原文预览）",
      silentTitle: "日志异常检测（无崩溃报告）",
      silentFiltered: "行常规日志已过滤",
      renderGroup: "渲染 / 光影 / OpenGL",
      mixinGroup: "Mixin 警告",
      skippedGroup: "跳过的 Mod / 数据包",
      otherGroup: "其他 [ERROR] 行",
      visualModsFlagged: "涉及的渲染/光影 Mod：",
      demoLabels: {
        "mc-26-4-java-25": "26.4 缺 Java 25",
        "client-mod-server": "客户端 Mod 装服务端",
        "oom-heap-space": "内存溢出 OOM",
        "silent-render-latest-log": "渲染异常 (latest.log)",
      },
    },
    modDiff: {
      beforeTitle: "变更前（可选）",
      afterTitle: "变更后（当前）",
      dropHint: "拖入 /mods 文件夹、.jar 或 latest.log",
      selectFiles: "选择 .jar / .log",
      loadDemo: "示例",
      clear: "清空",
      added: "新增",
      updated: "更新",
      removed: "移除",
      unchanged: "未变",
      renderRisks: "渲染类",
      renderTag: "渲染/光影",
      engineTag: "底层优化",
      filterAll: "全部",
      filterRender: "仅渲染类",
      bisectTitle: "对半排查",
      bisectDesc: "每轮将右侧灰色列表移出 /mods 进游戏测试，按结果点击下方按钮。",
      startAdded: "测新增",
      startRender: "先测渲染类",
      startAll: "测全部",
      stepOf: "第",
      testHalf: "留在 /mods",
      holdOutHalf: "暂时移出",
      bugStillHere: "问题还在（在左半边）",
      bugGone: "恢复正常（在右半边）",
      undo: "上一步",
      reset: "重置",
      culpritFound: "已定位问题 Mod：",
      copyList: "复制",
    },
    modFinder: {
      dropHint: "拖入世界文件夹或 level.dat 自动识别版本",
      selectBtn: "选择 level.dat",
      invalidFile: "无法读取，请拖入有效的 level.dat 或世界文件夹。",
      ver: "版本",
      searchPlaceholder: "搜索同版本 Mod...",
      searchBtn: "搜索",
      compatible: "个兼容结果",
      searching: "检索中...",
      noBuilds: "暂无该版本的匹配结果。",
      apiError: "Modrinth 接口连接失败。",
      clientOnly: "仅客户端",
      getJar: "获取 .jar",
      download: "下载",
      noFile: "无直链",
      needs: "需前置：",
      demoLabels: ["示例 1.21.4 Fabric", "示例 1.20.1 Forge"],
    },
    calculator: {
      mcVersion: "MC 版本",
      serverCore: "服务端核心",
      players: "在线人数",
      playersUnit: "人",
      minBoot: "最低能跑",
      sweetSpot: "推荐流畅",
      highView: "高视距 (12+)",
      preGen: "已预生成世界",
      redstone: "高频红石/生电",
      headroom: "预留容器缓冲",
      copyFlags: "复制参数",
      copiedFlags: "已复制！",
      cores: {
        vanilla: { label: "Vanilla 原版", unit: "数据包" },
        paper: { label: "Paper / Purpur", unit: "插件" },
        fabric: { label: "Fabric", unit: "Mod" },
        neoforge: { label: "NeoForge / Forge", unit: "Mod" },
        "heavy-modpack": { label: "大型整合包", unit: "Mod" },
      },
    },
    affiliate: {
      cpuTitle: () => "CPU 负载过高，建议更换高频主机",
      ramTitle: (gb, v) => `推荐配置：${gb}GB MC ${v} 服务器`,
      cta: (gb) => `查看 ${gb}GB 方案`,
      partnerNote: "推广链接",
    },
    footer: {
      local: "100% 浏览器本地运行",
      index: "报错索引",
      disclaimer: "非 Mojang / Microsoft 官方产品",
    },
  },

  "zh-TW": {
    privacyBadge: "100% 瀏覽器本地處理 — 檔案絕不上傳伺服器",
    nav: {
      analyzer: "日誌診斷",
      modDiff: "模組比對",
      modFinder: "存檔下Mod",
      calculator: "記憶體計算",
      guides: "報錯庫",
    },
    home: {
      title: "Minecraft 日誌診斷 · 模組比對排錯 · 記憶體計算",
      subtitle: "支援 MC 26.4 (Java 25) · 崩潰/debug.log 降噪 · 二分法排錯 · Modrinth",
      tabCrash: "崩潰 & 日誌診斷",
      tabDiff: "模組比對 & 二分法",
      tabMods: "存檔查版本下 Mod",
      tabRam: "開服記憶體 & 參數",
      commonFixes: "常見報錯速查",
      allGuides: "全部 20 項 →",
    },
    analyzer: {
      paste: "貼上日誌",
      upload: "上傳日誌",
      placeholder: "拖入 crash-report.txt、latest.log 或 debug.log，或貼上文字...",
      demo: "範例：",
      fullGuide: "完整指南",
      copyLine: "複製",
      culprit: "問題模組（點擊複製）：",
      copied: "已複製",
      adjustedCmd: "調整後的啟動參數",
      copyCmd: "複製指令",
      unlisted: "未命中致命崩潰規則，已整理去識別求助卡，可直接貼到 Discord 提問。",
      discordTitle: "去識別 Discord 求助卡",
      copyDiscord: "複製求助卡",
      copiedDiscord: "已複製！",
      largeFileLoaded: "已在本地記憶體掃描完成（大日誌已摺疊原文）",
      silentTitle: "無崩潰報告 — 在運行日誌中抓到靜默/渲染異常",
      silentFiltered: "行正常訊息已過濾",
      renderGroup: "光影 / 渲染 / OpenGL 異常",
      mixinGroup: "靜默 Mixin 警告",
      skippedGroup: "被靜默跳過的模組 / 資料包",
      otherGroup: "其他 [ERROR] 報錯行",
      visualModsFlagged: "高危畫面/渲染模組（建議優先關光影或移出測試）：",
      demoLabels: {
        "mc-26-4-java-25": "26.4 缺 Java 25",
        "client-mod-server": "客戶端模組誤裝伺服器",
        "oom-heap-space": "記憶體不足 OOM",
        "silent-render-latest-log": "無崩潰渲染異常 (latest.log)",
      },
    },
    modDiff: {
      beforeTitle: "變更前（正常版本）",
      afterTitle: "變更後（出問題版本）",
      dropHint: "拖入 /mods 資料夾、.jar 檔案或 latest.log / debug.log",
      selectFiles: "選擇 .jar / .log",
      loadDemo: "試玩範例比對",
      clear: "清空",
      added: "新增",
      updated: "版本更新",
      removed: "已移除",
      unchanged: "未變動",
      renderRisks: "高危渲染項",
      renderTag: "高危畫面/渲染",
      engineTag: "底層優化",
      filterAll: "全部變化",
      filterRender: "僅看高危渲染模組",
      bisectTitle: "排錯二分法助手（自動對半排查）",
      bisectDesc: "自動將嫌疑模組對半切分，測試 4~6 次即可鎖定真兇。",
      startAdded: "排查新增模組",
      startRender: "優先排查高危渲染",
      startAll: "排查新增+更新",
      stepOf: "第",
      testHalf: "保留啟用（本輪測試）",
      holdOutHalf: "暫時移出 /mods",
      bugStillHere: "問題仍在（在左半組）",
      bugGone: "恢復正常（在右半組）",
      undo: "復原",
      reset: "重置",
      culpritFound: "已鎖定真兇！",
      copyList: "複製清單",
    },
    modFinder: {
      dropHint: "拖入世界資料夾或 level.dat 自動辨識版本",
      selectBtn: "選擇 level.dat",
      invalidFile: "無法讀取，請拖入有效的 level.dat 或世界資料夾。",
      ver: "版本",
      searchPlaceholder: "搜尋同版本模組...",
      searchBtn: "搜尋",
      compatible: "個相容結果",
      searching: "搜尋中...",
      noBuilds: "找不到此版本的相容模組。",
      apiError: "Modrinth API 連線失敗。",
      clientOnly: "僅客戶端",
      getJar: "取得 .jar",
      download: "下載",
      noFile: "無直連檔案",
      needs: "需前置：",
      demoLabels: ["範例 1.21.4 Fabric", "範例 1.20.1 Forge"],
    },
    calculator: {
      mcVersion: "MC 版本",
      serverCore: "伺服器核心",
      players: "同時在線人數",
      playersUnit: "人",
      minBoot: "最低需求",
      sweetSpot: "推薦流暢",
      highView: "高視距 (12+)",
      preGen: "已預生成世界",
      redstone: "高頻紅石/生電",
      headroom: "預留容器緩衝",
      copyFlags: "複製參數",
      copiedFlags: "已複製！",
      cores: {
        vanilla: { label: "Vanilla 原版", unit: "資料包" },
        paper: { label: "Paper / Purpur", unit: "外掛" },
        fabric: { label: "Fabric", unit: "模組" },
        neoforge: { label: "NeoForge / Forge", unit: "模組" },
        "heavy-modpack": { label: "大型模組包", unit: "模組" },
      },
    },
    affiliate: {
      cpuTitle: () => "CPU 負載過高，建議升級高時脈主機",
      ramTitle: (gb, v) => `推薦方案：${gb}GB MC ${v} 伺服器`,
      cta: (gb) => `查看 ${gb}GB 方案`,
      partnerNote: "合作連結",
    },
    footer: {
      local: "100% 瀏覽器本地解析",
      index: "報錯索引",
      disclaimer: "非 Mojang / Microsoft 官方產品",
    },
  },

  ja: {
    privacyBadge: "100% ブラウザ内処理 — ファイルは外部送信されません",
    nav: {
      analyzer: "ログ診断",
      modDiff: "Mod比較",
      modFinder: "Mod検索",
      calculator: "RAM計算",
      guides: "エラー集",
    },
    home: {
      title: "Minecraft ログ診断 · Mod差分/二分探索 · RAM計算",
      subtitle: "MC 26.4 (Java 25) 対応 · latest.log / debug.log · Modrinth",
      tabCrash: "クラッシュ&ログ",
      tabDiff: "Mod比較 & 二分探索",
      tabMods: "ワールドMod検索",
      tabRam: "RAM & 起動引数",
      commonFixes: "よくあるエラー対処法",
      allGuides: "全20件を見る →",
    },
    analyzer: {
      paste: "貼り付け",
      upload: "ファイル",
      placeholder: "crash-report.txt / latest.log / debug.log をドロップまたは貼り付け...",
      demo: "デモ:",
      fullGuide: "詳細",
      copyLine: "コピー",
      culprit: "原因Mod (クリックでコピー):",
      copied: "コピー済",
      adjustedCmd: "推奨起動コマンド",
      copyCmd: "コピー",
      unlisted: "致命的クラッシュは未検出。下の匿名化サマリーを共有してください。",
      discordTitle: "匿名化済み Discord 質問カード",
      copyDiscord: "カードをコピー",
      copiedDiscord: "コピー済!",
      largeFileLoaded: "ローカルメモリで解析完了（大容量ログは折りたたみ表示）",
      silentTitle: "クラッシュなし — ログ内の描画/サイレント異常を検出",
      silentFiltered: "行のノイズを除外",
      renderGroup: "描画 / シェーダー / OpenGL 警告",
      mixinGroup: "サイレント Mixin 警告",
      skippedGroup: "スキップされたMod / データパック",
      otherGroup: "その他の [ERROR] 行",
      visualModsFlagged: "描画系リスクMod（まずシェーダーOFFや除外を推奨）:",
      demoLabels: {
        "mc-26-4-java-25": "MC 26.4 Java 25",
        "client-mod-server": "クライアントMod混入",
        "oom-heap-space": "メモリ不足 OOM",
        "silent-render-latest-log": "描画エラー (latest.log)",
      },
    },
    modDiff: {
      beforeTitle: "変更前（正常時）",
      afterTitle: "変更後（不具合発生時）",
      dropHint: "/mods フォルダ、.jar、または latest.log をドロップ",
      selectFiles: ".jar / .log 選択",
      loadDemo: "デモ比較",
      clear: "クリア",
      added: "追加",
      updated: "更新",
      removed: "削除",
      unchanged: "変更なし",
      renderRisks: "描画リスク",
      renderTag: "描画 / グラフィック",
      engineTag: "最適化 / エンジン",
      filterAll: "すべて表示",
      filterRender: "描画リスクのみ",
      bisectTitle: "二分探索ヘルパー（原因Mod特定）",
      bisectDesc: "候補を半分ずつ分けて最短4〜6回の起動で原因Modを特定します。",
      startAdded: "追加Modを調査",
      startRender: "描画リスクを優先調査",
      startAll: "追加+更新を調査",
      stepOf: "ステップ",
      testHalf: "有効のままテスト",
      holdOutHalf: "一時的に外す",
      bugStillHere: "不具合あり（左半分に原因）",
      bugGone: "不具合なし（右半分に原因）",
      undo: "戻す",
      reset: "リセット",
      culpritFound: "原因Modを特定しました!",
      copyList: "リストをコピー",
    },
    modFinder: {
      dropHint: "ワールドフォルダまたは level.dat をドロップして自動判定",
      selectBtn: "level.dat を選択",
      invalidFile: "読み込み失敗。有効な level.dat を指定してください。",
      ver: "Ver",
      searchPlaceholder: "対応Modを検索...",
      searchBtn: "検索",
      compatible: "件対応",
      searching: "検索中...",
      noBuilds: "このバージョン対応のModが見つかりません。",
      apiError: "Modrinth API の取得に失敗しました。",
      clientOnly: "クライアント専用",
      getJar: ".jar を取得",
      download: "DL",
      noFile: "ファイルなし",
      needs: "前提Mod:",
      demoLabels: ["例: 1.21.4 Fabric", "例: 1.20.1 Forge"],
    },
    calculator: {
      mcVersion: "MC バージョン",
      serverCore: "サーバー種別",
      players: "同時接続人数",
      playersUnit: "人",
      minBoot: "最小構成",
      sweetSpot: "推奨メモリ",
      highView: "高描画距離 (12+)",
      preGen: "チャンク事前生成",
      redstone: "大規模レッドストーン",
      headroom: "コンテナ余裕分",
      copyFlags: "引数をコピー",
      copiedFlags: "コピー済!",
      cores: {
        vanilla: { label: "Vanilla", unit: "データパック" },
        paper: { label: "Paper / Purpur", unit: "プラグイン" },
        fabric: { label: "Fabric", unit: "Mod" },
        neoforge: { label: "NeoForge / Forge", unit: "Mod" },
        "heavy-modpack": { label: "大型Modパック", unit: "Mod" },
      },
    },
    affiliate: {
      cpuTitle: (v) => `MC ${v} 向け高クロックCPUサーバーを見る`,
      ramTitle: (gb, v) => `推奨: ${gb}GB MC ${v} サーバー`,
      cta: (gb) => `${gb}GB プランを見る`,
      partnerNote: "提携リンク",
    },
    footer: {
      local: "ブラウザ内で完結（送信なし）",
      index: "エラー一覧",
      disclaimer: "Mojang AB / Microsoft 非公式ツール",
    },
  },

  es: {
    privacyBadge: "100% Local en tu navegador — Tus archivos nunca se suben",
    nav: {
      analyzer: "Logs",
      modDiff: "Diff Mods",
      modFinder: "Mods",
      calculator: "RAM",
      guides: "Guías",
    },
    home: {
      title: "Analizador de Logs, Mod Diff y Calculadora RAM",
      subtitle: "MC 26.4 (Java 25) · crash & debug.log · Búsqueda binaria · Modrinth",
      tabCrash: "Crash y Logs",
      tabDiff: "Mod Diff / Bisect",
      tabMods: "Mods por Mundo",
      tabRam: "RAM y Flags",
      commonFixes: "Errores Comunes",
      allGuides: "Ver las 20 guías →",
    },
    analyzer: {
      paste: "Pegar",
      upload: "Subir",
      placeholder: "Arrastra crash-report.txt, latest.log o debug.log — o pega aquí...",
      demo: "Demo:",
      fullGuide: "Guía",
      copyLine: "Copiar",
      culprit: "Mod culpable (clic para copiar):",
      copied: "Copiado",
      adjustedCmd: "Comando de inicio recomendado",
      copyCmd: "Copiar",
      unlisted: "Sin coincidencia fatal. Copia el resumen seguro para Discord o Reddit.",
      discordTitle: "Resumen seguro para Discord / Reddit",
      copyDiscord: "Copiar resumen",
      copiedDiscord: "¡Copiado!",
      largeFileLoaded: "Escaneado localmente en memoria (log grande comprimido)",
      silentTitle: "Sin Crash Report — Problemas silenciosos / de render detectados",
      silentFiltered: "líneas de ruido filtradas",
      renderGroup: "Alertas de Render / Shaders / OpenGL",
      mixinGroup: "Alertas Mixin silenciosas",
      skippedGroup: "Mods / Datapacks omitidos",
      otherGroup: "Otras líneas [ERROR]",
      visualModsFlagged: "Mods visuales sospechosos (desactiva shaders primero):",
      demoLabels: {
        "mc-26-4-java-25": "MC 26.4 Java 25",
        "client-mod-server": "Mod cliente en servidor",
        "oom-heap-space": "Sin memoria RAM",
        "silent-render-latest-log": "Bug de Render (latest.log)",
      },
    },
    modDiff: {
      beforeTitle: "Antes (Funcionaba)",
      afterTitle: "Después (Con fallo)",
      dropHint: "Arrastra carpeta /mods, archivos .jar o latest.log",
      selectFiles: "Elegir .jar / .log",
      loadDemo: "Demo Diff",
      clear: "Limpiar",
      added: "Añadidos",
      updated: "Actualizados",
      removed: "Eliminados",
      unchanged: "Sin cambios",
      renderRisks: "Riesgo Render",
      renderTag: "Render / Visual",
      engineTag: "Motor / Rend.",
      filterAll: "Todos",
      filterRender: "Solo Render",
      bisectTitle: "Asistente de Búsqueda Binaria (Bisect)",
      bisectDesc: "Divide los mods sospechosos por la mitad automáticamente.",
      startAdded: "Probar Añadidos",
      startRender: "Probar Riesgo Render",
      startAll: "Probar Añadidos + Act.",
      stepOf: "Paso",
      testHalf: "Dejar activos (Probar)",
      holdOutHalf: "Quitar temporalmente",
      bugStillHere: "Sigue fallando (Izquierda)",
      bugGone: "Se arregló (Derecha)",
      undo: "Deshacer",
      reset: "Reiniciar",
      culpritFound: "¡Mod culpable encontrado!",
      copyList: "Copiar lista",
    },
    modFinder: {
      dropHint: "Arrastra tu carpeta de mundo o level.dat para detectar la versión",
      selectBtn: "Elegir level.dat",
      invalidFile: "Archivo inválido. Arrastra un level.dat válido.",
      ver: "Ver",
      searchPlaceholder: "Buscar mods compatibles...",
      searchBtn: "Buscar",
      compatible: "compatibles",
      searching: "Buscando...",
      noBuilds: "No se encontraron mods para esta versión.",
      apiError: "Error al conectar con Modrinth.",
      clientOnly: "Solo cliente",
      getJar: "Ver .jar",
      download: "Descargar",
      noFile: "Sin archivo",
      needs: "Requiere:",
      demoLabels: ["1.21.4 Fabric", "1.20.1 Forge"],
    },
    calculator: {
      mcVersion: "Versión MC",
      serverCore: "Núcleo",
      players: "Jugadores",
      playersUnit: "",
      minBoot: "Mínimo",
      sweetSpot: "Recomendado",
      highView: "Distancia alta (12+)",
      preGen: "Mundo pre-generado",
      redstone: "Redstone intensa",
      headroom: "Margen contenedor",
      copyFlags: "Copiar Flags",
      copiedFlags: "¡Copiado!",
      cores: {
        vanilla: { label: "Vanilla", unit: "Datapacks" },
        paper: { label: "Paper / Purpur", unit: "Plugins" },
        fabric: { label: "Fabric", unit: "Mods" },
        neoforge: { label: "NeoForge / Forge", unit: "Mods" },
        "heavy-modpack": { label: "Modpack Pesado", unit: "Mods" },
      },
    },
    affiliate: {
      cpuTitle: (v) => `¿Necesitas mejor CPU para MC ${v}?`,
      ramTitle: (gb, v) => `Recomendado: Servidor MC ${v} de ${gb}GB`,
      cta: (gb) => `Lanzar ${gb}GB`,
      partnerNote: "Enlace afiliado",
    },
    footer: {
      local: "100% local en tu navegador",
      index: "Índice de errores",
      disclaimer: "No afiliado a Mojang AB ni Microsoft.",
    },
  },

  pt: {
    privacyBadge: "100% Local no navegador — Seus arquivos nunca saem do PC",
    nav: {
      analyzer: "Logs",
      modDiff: "Mod Diff",
      modFinder: "Mods",
      calculator: "RAM",
      guides: "Guias",
    },
    home: {
      title: "Analisador de Logs, Mod Diff e Calculadora RAM",
      subtitle: "MC 26.4 (Java 25) · crash & debug.log · Busca binária · Modrinth",
      tabCrash: "Crash e Logs",
      tabDiff: "Mod Diff / Bisect",
      tabMods: "Mods do Mundo",
      tabRam: "RAM e Flags",
      commonFixes: "Erros Frequentes",
      allGuides: "Ver todos os 20 guias →",
    },
    analyzer: {
      paste: "Colar",
      upload: "Enviar",
      placeholder: "Arraste crash-report.txt, latest.log ou debug.log — ou cole aqui...",
      demo: "Demo:",
      fullGuide: "Guia",
      copyLine: "Copiar",
      culprit: "Mod culpado (clique p/ copiar):",
      copied: "Copiado",
      adjustedCmd: "Comando de inicialização sugerido",
      copyCmd: "Copiar",
      unlisted: "Sem regra fatal exata. Copie o resumo abaixo para pedir ajuda no Discord.",
      discordTitle: "Resumo seguro para Discord / Reddit",
      copyDiscord: "Copiar resumo",
      copiedDiscord: "Copiado!",
      largeFileLoaded: "Escaneado localmente na memória (log grande resumido)",
      silentTitle: "Sem Crash Report — Falhas silenciosas / de render no log",
      silentFiltered: "linhas de ruído filtradas",
      renderGroup: "Alertas de Render / Shaders / OpenGL",
      mixinGroup: "Alertas Mixin silenciosos",
      skippedGroup: "Mods / Datapacks ignorados",
      otherGroup: "Outras linhas [ERROR]",
      visualModsFlagged: "Mods visuais sinalizados (teste desligar shaders primeiro):",
      demoLabels: {
        "mc-26-4-java-25": "MC 26.4 Java 25",
        "client-mod-server": "Mod cliente no servidor",
        "oom-heap-space": "Sem RAM (OOM)",
        "silent-render-latest-log": "Bug de Render (latest.log)",
      },
    },
    modDiff: {
      beforeTitle: "Antes (Funcionando)",
      afterTitle: "Depois (Com falha)",
      dropHint: "Arraste pasta /mods, arquivos .jar ou latest.log",
      selectFiles: "Escolher .jar / .log",
      loadDemo: "Demo Diff",
      clear: "Limpar",
      added: "Adicionados",
      updated: "Atualizados",
      removed: "Removidos",
      unchanged: "Iguais",
      renderRisks: "Risco Render",
      renderTag: "Render / Visual",
      engineTag: "Motor / Perf.",
      filterAll: "Todas",
      filterRender: "Só Render",
      bisectTitle: "Assistente de Busca Binária (Bisect)",
      bisectDesc: "Divide mods suspeitos ao meio automaticamente para achar o culpado.",
      startAdded: "Testar Adicionados",
      startRender: "Testar Risco Render",
      startAll: "Testar Adic. + Atual.",
      stepOf: "Passo",
      testHalf: "Manter ativos (Testar)",
      holdOutHalf: "Mover fora por enquanto",
      bugStillHere: "Bug continua (Esquerda)",
      bugGone: "Bug sumiu (Direita)",
      undo: "Desfazer",
      reset: "Reiniciar",
      culpritFound: "Mod culpado isolado!",
      copyList: "Copiar lista",
    },
    modFinder: {
      dropHint: "Arraste a pasta do mundo ou level.dat para detectar a versão",
      selectBtn: "Escolher level.dat",
      invalidFile: "Arquivo inválido. Arraste um level.dat válido.",
      ver: "Ver",
      searchPlaceholder: "Buscar mods compatíveis...",
      searchBtn: "Buscar",
      compatible: "compatíveis",
      searching: "Buscando...",
      noBuilds: "Nenhum mod encontrado para esta versão.",
      apiError: "Falha ao conectar ao Modrinth.",
      clientOnly: "Só Cliente",
      getJar: "Obter .jar",
      download: "Baixar",
      noFile: "Sem arquivo",
      needs: "Requer:",
      demoLabels: ["1.21.4 Fabric", "1.20.1 Forge"],
    },
    calculator: {
      mcVersion: "Versão MC",
      serverCore: "Plataforma",
      players: "Jogadores",
      playersUnit: "",
      minBoot: "Mínimo",
      sweetSpot: "Recomendado",
      highView: "Visão alta (12+)",
      preGen: "Mundo pré-gerado",
      redstone: "Redstone pesada",
      headroom: "Margem container",
      copyFlags: "Copiar Flags",
      copiedFlags: "Copiado!",
      cores: {
        vanilla: { label: "Vanilla", unit: "Datapacks" },
        paper: { label: "Paper / Purpur", unit: "Plugins" },
        fabric: { label: "Fabric", unit: "Mods" },
        neoforge: { label: "NeoForge / Forge", unit: "Mods" },
        "heavy-modpack": { label: "Modpack Pesado", unit: "Mods" },
      },
    },
    affiliate: {
      cpuTitle: (v) => `Precisa de CPU mais rápida para MC ${v}?`,
      ramTitle: (gb, v) => `Recomendado: Servidor MC ${v} de ${gb}GB`,
      cta: (gb) => `Criar ${gb}GB`,
      partnerNote: "Link parceiro",
    },
    footer: {
      local: "100% local no navegador",
      index: "Índice de erros",
      disclaimer: "Não afiliado à Mojang AB ou Microsoft.",
    },
  },

  de: {
    privacyBadge: "100% Lokal im Browser — Dateien verlassen dein Gerät nie",
    nav: {
      analyzer: "Log-Check",
      modDiff: "Mod-Diff",
      modFinder: "Mod-Finder",
      calculator: "RAM",
      guides: "Guides",
    },
    home: {
      title: "Minecraft Log-Analyzer, Mod-Diff & RAM-Rechner",
      subtitle: "MC 26.4 (Java 25) · crash & debug.log · Binäre Suche · Modrinth",
      tabCrash: "Crash & Logs",
      tabDiff: "Mod-Diff & Bisect",
      tabMods: "Welt Mod-Finder",
      tabRam: "RAM & Flags",
      commonFixes: "Häufige Fehler",
      allGuides: "Alle 20 Guides →",
    },
    analyzer: {
      paste: "Einfügen",
      upload: "Datei",
      placeholder: "crash-report.txt, latest.log oder debug.log hierher ziehen...",
      demo: "Demo:",
      fullGuide: "Guide",
      copyLine: "Kopieren",
      culprit: "Verursacher (Klick zum Kopieren):",
      copied: "Kopiert",
      adjustedCmd: "Angepasster Startbefehl",
      copyCmd: "Kopieren",
      unlisted: "Kein schwerer Crash erkannt. Nutze die bereinigte Karte für Discord/Reddit.",
      discordTitle: "Bereinigte Discord / Reddit Karte",
      copyDiscord: "Karte kopieren",
      copiedDiscord: "Kopiert!",
      largeFileLoaded: "Lokal im Speicher gescannt (großes Log eingeklappt)",
      silentTitle: "Kein Crash-Report — Stille / Render-Fehler im Log gefunden",
      silentFiltered: "Rauschzeilen gefiltert",
      renderGroup: "Render- / Shader- / OpenGL-Warnungen",
      mixinGroup: "Stille Mixin-Warnungen",
      skippedGroup: "Übersprungene Mods / Datapacks",
      otherGroup: "Weitere [ERROR]-Zeilen",
      visualModsFlagged: "Verdächtige Grafik-Mods (zuerst Shader deaktivieren):",
      demoLabels: {
        "mc-26-4-java-25": "MC 26.4 Java 25",
        "client-mod-server": "Client-Mod am Server",
        "oom-heap-space": "RAM voll (OOM)",
        "silent-render-latest-log": "Render-Fehler (latest.log)",
      },
    },
    modDiff: {
      beforeTitle: "Vorher (Funktionierend)",
      afterTitle: "Nachher (Defekt / Aktualisiert)",
      dropHint: "/mods-Ordner, .jar-Dateien oder latest.log ziehen",
      selectFiles: ".jar / .log wählen",
      loadDemo: "Demo-Diff",
      clear: "Leeren",
      added: "Hinzugefügt",
      updated: "Aktualisiert",
      removed: "Entfernt",
      unchanged: "Unverändert",
      renderRisks: "Render-Risiken",
      renderTag: "Render / Grafik",
      engineTag: "Engine / Perf.",
      filterAll: "Alle Änderungen",
      filterRender: "Nur Render-Risiken",
      bisectTitle: "Binäre-Suche-Helfer (Bisect)",
      bisectDesc: "Teilt verdächtige Mods automatisch in Hälften – Ursache in 4–6 Starts finden.",
      startAdded: "Hinzugefügte testen",
      startRender: "Render-Risiken zuerst",
      startAll: "Hinzugefügt + Akt.",
      stepOf: "Schritt",
      testHalf: "Aktiv lassen (Testgruppe)",
      holdOutHalf: "Vorübergehend rausnehmen",
      bugStillHere: "Fehler noch da (Links behalten)",
      bugGone: "Fehler weg (Rechts prüfen)",
      undo: "Zurück",
      reset: "Neu starten",
      culpritFound: "Verursacher gefunden!",
      copyList: "Liste kopieren",
    },
    modFinder: {
      dropHint: "Weltordner oder level.dat hierher ziehen zur Versionserkennung",
      selectBtn: "level.dat wählen",
      invalidFile: "Ungültige Datei. Bitte eine gültige level.dat wählen.",
      ver: "Ver",
      searchPlaceholder: "Kompatible Mods suchen...",
      searchBtn: "Suchen",
      compatible: "kompatibel",
      searching: "Suche...",
      noBuilds: "Keine passenden Builds für diese Version.",
      apiError: "Modrinth-API nicht erreichbar.",
      clientOnly: "Nur Client",
      getJar: ".jar holen",
      download: "Download",
      noFile: "Keine Datei",
      needs: "Benötigt:",
      demoLabels: ["1.21.4 Fabric", "1.20.1 Forge"],
    },
    calculator: {
      mcVersion: "MC-Version",
      serverCore: "Server-Core",
      players: "Spieler",
      playersUnit: "",
      minBoot: "Minimum",
      sweetSpot: "Empfohlen",
      highView: "Hohe Sichtweite (12+)",
      preGen: "Welt vorgeneriert",
      redstone: "Viel Redstone",
      headroom: "Container-Puffer",
      copyFlags: "Flags kopieren",
      copiedFlags: "Kopiert!",
      cores: {
        vanilla: { label: "Vanilla", unit: "Datapacks" },
        paper: { label: "Paper / Purpur", unit: "Plugins" },
        fabric: { label: "Fabric", unit: "Mods" },
        neoforge: { label: "NeoForge / Forge", unit: "Mods" },
        "heavy-modpack": { label: "Großes Modpack", unit: "Mods" },
      },
    },
    affiliate: {
      cpuTitle: (v) => `Schnellere CPU für MC ${v} benötigt?`,
      ramTitle: (gb, v) => `Empfohlen: ${gb}GB MC ${v} Server`,
      cta: (gb) => `${gb}GB Server starten`,
      partnerNote: "Partner-Link",
    },
    footer: {
      local: "100% lokal im Browser",
      index: "Fehler-Index",
      disclaimer: "Nicht verbunden mit Mojang AB oder Microsoft.",
    },
  },
};

export function getUiBundle(lang: Lang): UiBundle {
  return UI_BUNDLES[lang] || UI_BUNDLES.en;
}
