import type { ArtifactLink, Localized } from "./artifacts";

export type TalkItem = {
  id: string;
  date: string;
  dateText: Localized;
  venue: Localized;
  title: Localized;
  summary: Localized;
  tags: Localized<string[]>;
  featured: boolean;
  artifacts: ArtifactLink[];
  relatedResearchId?: string;
  relatedProjectId?: string;
  detailSlug?: string;
};

export const talks: TalkItem[] = [
  {
    id: "agn-cosmological-distances",
    featured: true,
    date: "2026-12-09",
    dateText: { en: "December 9, 2026", "zh-cn": "2026 年 12 月 9 日", "zh-hk": "2026 年 12 月 9 日" },
    title: {
      en: "Active Galactic Nuclei as Cosmological Distance Indicators",
      "zh-cn": "活动星系核作为宇宙学距离指示器",
      "zh-hk": "活動星系核作為宇宙學距離指示器",
    },
    venue: {
      en: "Distance Measurement in Astronomy · Course talk",
      "zh-cn": "天文距离测量 · 课程报告",
      "zh-hk": "天文距離測量 · 課程報告",
    },
    summary: {
      en: "This talk compares luminosity distances from the quasar X-ray–ultraviolet relation and broad-line reverberation mapping, focusing on calibration and selection effects.",
      "zh-cn": "比较类星体 X 射线–紫外关系与宽线区混响映射给出的光度距离，讨论标定和样本选择的影响。",
      "zh-hk": "比較類星體 X 射線–紫外關係與寬線區混響映射所得的光度距離，探討標定及樣本選擇的影響。",
    },
    tags: {
      en: ["Active galactic nuclei", "Cosmological distances", "Reverberation mapping"],
      "zh-cn": ["活动星系核", "宇宙学距离", "混响映射"],
      "zh-hk": ["活動星系核", "宇宙學距離", "混響映射"],
    },
    artifacts: [
      {
        kind: "slides",
        href: "/assets/talks/agn-cosmological-distances/agn-distance-v3-slides-en.pdf",
        originalLang: "en",
      },
    ],
  },
];
