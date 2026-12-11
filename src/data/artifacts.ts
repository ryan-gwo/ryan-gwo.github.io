import type { SiteLocale } from "./siteContent";

export type Localized<T = string> = Record<SiteLocale, T>;
export const artifactKinds = ["slides", "report", "code", "poster", "demo", "external"] as const;
export type ArtifactKind = typeof artifactKinds[number];

export type ArtifactLink = {
  kind: ArtifactKind;
  label?: Localized;
  href: string | Partial<Localized>;
  originalLang?: SiteLocale;
  download?: boolean;
};

const labels: Localized<Record<ArtifactKind, string>> = {
  en: { slides: "Slides", report: "Report PDF", code: "Code", poster: "Poster", demo: "Demo", external: "External link" },
  "zh-cn": { slides: "幻灯片", report: "报告 PDF", code: "代码", poster: "海报", demo: "演示", external: "外部链接" },
  "zh-hk": { slides: "投影片", report: "報告 PDF", code: "程式碼", poster: "海報", demo: "示範", external: "外部連結" },
};
const languageNames: Localized<Localized> = {
  en: { en: "EN", "zh-cn": "Simplified Chinese", "zh-hk": "Traditional Chinese" },
  "zh-cn": { en: "EN", "zh-cn": "简体中文", "zh-hk": "繁体中文" },
  "zh-hk": { en: "EN", "zh-cn": "簡體中文", "zh-hk": "繁體中文" },
};

export function getArtifactLinks(artifacts: ArtifactLink[], locale: SiteLocale) {
  return artifacts.flatMap((artifact) => {
    const localized = typeof artifact.href === "string" ? undefined : artifact.href;
    const language = localized
      ? ([locale, "en", "zh-cn", "zh-hk"] as const).find((lang) => localized[lang])
      : artifact.originalLang;
    const href = typeof artifact.href === "string" ? artifact.href : language && artifact.href[language];
    if (!href) return [];

    const label = artifact.label?.[locale] ?? labels[locale][artifact.kind];
    const preview = /^(https?:)?\/\//i.test(href) || /\.pdf(?:$|[?#])/i.test(href)
      || ["slides", "report", "poster"].includes(artifact.kind);
    return [{
      href,
      label: language ? `${label} (${languageNames[locale][language]})` : label,
      download: artifact.download || undefined,
      target: preview && !artifact.download ? "_blank" : undefined,
    }];
  });
}
