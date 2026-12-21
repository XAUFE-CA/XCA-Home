export const origin = "https://xcac.net";
const organizationUrl = "https://github.com/XAUFE-CA";
export const repository = `${organizationUrl}/XCA-Home`;
export const copyright = {
  since: 2026,
  organization: "XAUFE-CA",
  organizationUrl,
  author: "Shenshijun",
  authorUrl: "https://shenshijun.space",
  registration: "陕ICP备2026036816号-1",
  registrationUrl: "https://beian.miit.gov.cn/",
} as const;

export const locales = {
  "zh-CN": {
    path: "/",
    og: "zh_CN",
    language: "简体中文",
    switchLanguage: "切换到英文",
    brand: "XCA 计算机学社",
    title: "XCA 计算机学社 · 官方主页",
    description:
      "西安财经大学计算机学社（XCA）官方主页。通过学社门户 XCA Portal 了解近期活动和成员作品。在线评测系统 XCA OJ 正在开发中。",
    displayGroup: "显示",
    languageGroup: "语言",
    motto: "真诚、包容、和谐、热爱",
    enter: "点击进入",
    development: "开发中",
    dark: "切换到深色模式",
    light: "切换到浅色模式",
    pause: "暂停动画",
    play: "继续动画",
  },
  en: {
    path: "/en/",
    og: "en_US",
    language: "English",
    switchLanguage: "Switch to Simplified Chinese",
    brand: "XAUFE Computer Association",
    title: "XCA · Official Home of the XAUFE Computer Association",
    description:
      "Official home of the XAUFE Computer Association (XCA). Find events and member projects on XCA Portal. Our online judge, XCA OJ, is in development.",
    displayGroup: "Display",
    languageGroup: "Language",
    motto: "Sincerity, inclusion, harmony, passion",
    enter: "Enter",
    development: "In development",
    dark: "Switch to dark mode",
    light: "Switch to light mode",
    pause: "Pause animation",
    play: "Resume animation",
  },
} as const;

export type Locale = keyof typeof locales;
export type Renderer = "orbits" | "lattice";

interface Product {
  id: string;
  name: string;
  url: `https://${string}`;
  subtitle: Record<Locale, string>;
  description: Record<Locale, string>;
  theme: "sky" | "mint";
  renderer: Renderer;
  available: boolean;
}

export const products = [
  {
    id: "portal",
    name: "XCA Portal",
    url: "https://portal.xcac.net",
    subtitle: { "zh-CN": "学社门户", en: "Club portal" },
    description: {
      "zh-CN": "社区 · 成员 · 活动",
      en: "Community · Members · Events",
    },
    theme: "sky",
    renderer: "orbits",
    available: true,
  },
  {
    id: "oj",
    name: "XCA OJ",
    url: "https://oj.xcac.net",
    subtitle: { "zh-CN": "在线评测系统", en: "Online judge" },
    description: {
      "zh-CN": "算法 · 评测 · 竞赛",
      en: "Algorithms · Judging · Contests",
    },
    theme: "mint",
    renderer: "lattice",
    available: false,
  },
] as const satisfies readonly Product[];
