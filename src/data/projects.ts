import type { ArtifactLink, Localized } from "./artifacts";

export type ProjectItem = {
  id: string;
  category: "coursework" | "code";
  featured: boolean;
  date: string;
  dateText: Localized;
  title: Localized;
  context: Localized;
  summary: Localized;
  tags: Localized<string[]>;
  artifacts: ArtifactLink[];
  detailSlug?: string;
};

export const projects: ProjectItem[] = [
  {
    id: "spectral-sirens-stage-a",
    category: "coursework",
    featured: true,
    date: "2026-12-07",
    dateText: { en: "December 7, 2026", "zh-cn": "2026 年 12 月 7 日", "zh-hk": "2026 年 12 月 7 日" },
    title: {
      en: "Inferring the Hubble Constant with Spectral Sirens",
      "zh-cn": "用谱标准汽笛推断哈勃常数",
      "zh-hk": "以譜標準汽笛推斷哈勃常數",
    },
    context: {
      en: "Cosmology and Galaxy Formation",
      "zh-cn": "宇宙学与星系形成",
      "zh-hk": "宇宙學與星系形成",
    },
    summary: {
      en: "A two-parameter simulation compares a DeepSets neural posterior estimator with grid-based inference for binary black hole catalogs.",
      "zh-cn": "用双黑洞模拟目录，通过二维实验比较 DeepSets 神经后验估计与基于网格的分层贝叶斯推断。",
      "zh-hk": "使用雙黑洞模擬目錄，透過二維實驗比較 DeepSets 神經後驗估計與以網格為基礎的分層貝葉斯推斷。",
    },
    tags: {
      en: ["Gravitational waves", "Cosmology", "Simulation-based inference"],
      "zh-cn": ["引力波", "宇宙学", "基于模拟的推断"],
      "zh-hk": ["引力波", "宇宙學", "基於模擬的推斷"],
    },
    artifacts: [
      { kind: "report", href: "/assets/projects/spectral-sirens-stage-a/report-en.pdf", originalLang: "en" },
      { kind: "report", href: "/assets/projects/spectral-sirens-stage-a/report-zh-cn.pdf", originalLang: "zh-cn" },
      { kind: "slides", href: "/assets/projects/spectral-sirens-stage-a/slides-en.pdf", originalLang: "en" },
      { kind: "slides", href: "/assets/projects/spectral-sirens-stage-a/slides-zh-cn.pdf", originalLang: "zh-cn" },
      { kind: "code", href: "https://github.com/ryan-gwo/spectral-siren-npe" },
    ],
    detailSlug: "spectral-sirens-stage-a",
  },
  {
    id: "astermargin",
    category: "code",
    featured: false,
    date: "2026-11-26",
    dateText: { en: "November 26, 2026", "zh-cn": "2026 年 11 月 26 日", "zh-hk": "2026 年 11 月 26 日" },
    title: { en: "AsterMargin", "zh-cn": "AsterMargin 星笺", "zh-hk": "AsterMargin 星箋" },
    context: { en: "Zotero extension · v0.1.9", "zh-cn": "Zotero 插件 · v0.1.9", "zh-hk": "Zotero 附加元件 · v0.1.9" },
    summary: {
      en: "An open-source Zotero extension for searching a literature library and asking questions about papers with a model provider of your choice.",
      "zh-cn": "开源 Zotero 插件，可检索文献库，并通过自选的模型服务针对论文内容提问。",
      "zh-hk": "開源 Zotero 附加元件，可搜尋文獻庫，並透過自選的模型服務就論文內容提問。",
    },
    tags: {
      en: ["Zotero", "Literature reading", "Open source"],
      "zh-cn": ["Zotero", "文献阅读", "开源"],
      "zh-hk": ["Zotero", "文獻閱讀", "開源"],
    },
    artifacts: [{ kind: "code", href: "https://github.com/ryan-gwo/astermargin" }],
  },
];
