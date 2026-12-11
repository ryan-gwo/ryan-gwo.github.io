import { isLegacyRedirect } from "./redirects";
import {
  competitionResources,
  getCompetitionBasePath,
  getEditionPath,
  localePrefixes,
  type CompetitionEdition,
  type CompetitionSlug,
  type ResourceLocale,
} from "../data/competitionResources";

export type SiteLocale = ResourceLocale;
export type RouteId =
  | "home"
  | "research"
  | "cv"
  | "projects"
  | "project"
  | "notes"
  | "note"
  | "resources"
  | "training"
  | "publications";

export const normalizeRoute = (route: string) => {
  if (!route || route === "/") return "/";
  const withLeadingSlash = route.startsWith("/") ? route : `/${route}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
};

const routePaths: Record<RouteId, string> = {
  home: "/",
  research: "/research/",
  cv: "/cv/",
  projects: "/projects/",
  project: "/projects/",
  notes: "/notes/",
  note: "/notes/",
  resources: "/resources/",
  training: "/resources/training/",
  publications: "/publications/",
};

const staticRoutes = Object.keys(import.meta.glob("../pages/**/*.{astro,md,mdx}"))
  .filter((filePath) => !filePath.includes("["))
  .map((filePath) => {
    const route = filePath.replace("../pages", "").replace(/\.(astro|mdx?|md)$/i, "");
    return normalizeRoute(route.replace(/\/index$/, ""));
  })
  .filter((route) => !isLegacyRedirect(route));

export const knownRoutes = new Set<string>(staticRoutes);

type DetailRoute = "project" | "note";
type DetailModule = {
  frontmatter: { locale: SiteLocale; slug: string; translationKey: string };
  rawContent: () => string;
};

const detailModules = {
  project: import.meta.glob<DetailModule>("../content/projects/**/*.md", { eager: true }),
  note: import.meta.glob<DetailModule>("../content/notes/**/*.md", { eager: true }),
};
const locales = Object.keys(localePrefixes) as SiteLocale[];
const detailPath = (kind: DetailRoute, locale: SiteLocale, slug: string) =>
  normalizeRoute(`${localePrefixes[locale]}${routePaths[kind]}${slug}/`);
const translationsByRoute = new Map<string, Record<SiteLocale, string>>();

for (const kind of ["project", "note"] as const) {
  const translations = new Map<string, Partial<Record<SiteLocale, string>>>();
  const seenPaths = new Set<string>();
  for (const { frontmatter: { locale, slug, translationKey }, rawContent } of Object.values(detailModules[kind])) {
    if (!rawContent().trim()) continue;

    const path = detailPath(kind, locale, slug);
    const group = translations.get(translationKey) ?? {};
    if (group[locale] || seenPaths.has(path)) {
      throw new Error(`Duplicate ${kind} route or translation: ${path} (${translationKey})`);
    }
    group[locale] = path;
    translations.set(translationKey, group);
    seenPaths.add(path);
  }

  for (const group of translations.values()) {
    if (!group.en || !group["zh-cn"] || !group["zh-hk"]) continue;
    const complete = { en: group.en, "zh-cn": group["zh-cn"], "zh-hk": group["zh-hk"] };
    for (const path of Object.values(complete)) {
      translationsByRoute.set(path, complete);
      knownRoutes.add(path);
    }
  }
}

export const hasDetailRoute = (kind: DetailRoute, locale: SiteLocale, slug: string) =>
  translationsByRoute.has(detailPath(kind, locale, slug));

export const getDetailPath = (kind: DetailRoute, locale: SiteLocale, slug: string) =>
  translationsByRoute.get(detailPath(kind, "en", slug))?.[locale]
  ?? translationsByRoute.get(detailPath(kind, locale, slug))?.[locale];

for (const locale of locales) {
  for (const competition of Object.values(competitionResources[locale])) {
    knownRoutes.add(normalizeRoute(getCompetitionBasePath(locale, competition.slug)));
    for (const edition of competition.editions) {
      knownRoutes.add(normalizeRoute(getEditionPath(locale, competition.slug, edition)));
    }
  }
}

export const localeHomeLinks: Record<SiteLocale, string> = {
  en: "/",
  "zh-cn": "/zh-cn/",
  "zh-hk": "/zh-hk/",
};

export const getLocalePrefix = (locale: SiteLocale) => localePrefixes[locale];

export const getRoutePath = (route: RouteId) => routePaths[route];

export const getCurrentLocalePrefix = (pathname: string) => {
  const path = normalizeRoute(pathname);
  if (path.startsWith("/zh-cn/")) return "/zh-cn";
  if (path.startsWith("/zh-hk/")) return "/zh-hk";
  return "";
};

const stripLocalePrefix = (pathname: string) => {
  const normalized = normalizeRoute(pathname);
  const prefix = getCurrentLocalePrefix(normalized);
  return prefix ? normalized.slice(prefix.length) || "/" : normalized;
};

export const exactLocalizedPath = (pathname: string, targetLocale: SiteLocale) => {
  const detail = translationsByRoute.get(normalizeRoute(pathname));
  if (detail) return detail[targetLocale];

  const pathWithoutLocale = stripLocalePrefix(pathname);
  const prefix = getLocalePrefix(targetLocale);
  return normalizeRoute(`${prefix}${pathWithoutLocale}`);
};

type RouteParams = {
  slug?: string;
  competition?: CompetitionSlug;
  edition?: CompetitionEdition;
};

export const localizedPath = (
  route: RouteId,
  targetLocale: SiteLocale,
  params: RouteParams = {},
) => {
  if (route === "project" || route === "note") {
    if (!params.slug) throw new Error(`A ${route} slug is required.`);
    return detailPath(route, targetLocale, params.slug);
  }

  if (params.competition && params.edition) {
    return getEditionPath(targetLocale, params.competition, params.edition);
  }

  if (params.competition) {
    return getCompetitionBasePath(targetLocale, params.competition);
  }

  const candidate = normalizeRoute(`${getLocalePrefix(targetLocale)}${getRoutePath(route)}`);
  return knownRoutes.has(candidate) || route === "publications" ? candidate : localeHomeLinks[targetLocale];
};

export const localizedRoute = (route: RouteId, targetLocale: SiteLocale) => localizedPath(route, targetLocale);

export const getEntryAnchor = (section: "research" | "projects" | "notes", locale: SiteLocale, id: string) =>
  `${localizedRoute(section, locale)}#${id}`;

export const getLocaleAlternates = (pathname: string, site: URL) => {
  return locales
    .flatMap((locale) => {
      const path = exactLocalizedPath(pathname, locale);
      return path && knownRoutes.has(path) ? [{ locale, path, href: new URL(path, site).toString() }] : [];
    })
    .filter((alternate, index, entries) => entries.findIndex((entry) => entry.href === alternate.href) === index);
};
