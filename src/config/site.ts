export const SITE_CONFIG = {
  name: "CraftDiag",
  tagline: "Instant Minecraft Crash Log Analyzer & Server RAM Calculator",
  description:
    "100% browser-based, private Minecraft crash log analyzer and server RAM calculator updated for Minecraft 26.4 Deep Freeze (Java 25). Pinpoint culprit mods, generate Aikar's or ZGC flags, and copy clean Discord help cards.",
  url: "https://craftdiag.pages.dev",
  latestMcVersion: "26.4",
  latestMcCodename: "Deep Freeze",
  latestJavaVersion: 25,

  // Set NEXT_PUBLIC_ADSENSE_CLIENT in Vercel env vars once approved (e.g. "ca-pub-xxxxxxxxxxxxxxxx")
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "",

  // Optional: free Web3Forms access key (https://web3forms.com) to receive feedback directly
  web3formsKey: process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "",
  feedbackEmail: process.env.NEXT_PUBLIC_FEEDBACK_EMAIL || "",
  githubRepoUrl: "https://github.com/xin-qingnian66/craftdiag",

  // Replace these placeholder affiliate URLs with your BisectHosting / Apex Hosting affiliate links
  affiliates: {
    primary: {
      name: "BisectHosting",
      baseUrl: "https://www.bisecthosting.com/clients/aff.php?aff=7633",
      promoBadge: "25% OFF FIRST MONTH",
      tagline: "1-Click Modpack Installer · Instant Java 25 Support for MC 26.4",
    },
    secondary: {
      name: "Apex Hosting",
      baseUrl: "https://apexminecrafthosting.com/?ref=YOUR_AFFILIATE_ID",
      promoBadge: "24/7 LIVE SUPPORT",
      tagline: "Low-Latency Global Nodes · Free Modpack Setup",
    },
  },
} as const;
