import { getCollection } from "astro:content";
import type { ArtifactLink } from "../data/artifacts";
import { projects } from "../data/projects";
import { research } from "../data/research";
import { talks } from "../data/talks";
import { getDetailPath, getEntryAnchor, hasDetailRoute, localizedPath, type SiteLocale } from "./routes";

export type CatalogCategory = "coursework" | "code" | "talk" | "note";

export type CatalogEntry = {
  id: string;
  category: CatalogCategory;
  title: string;
  summary: string;
  context?: string;
  date: string;
  dateText: string;
  tags: string[];
  featured: boolean;
  artifacts: ArtifactLink[];
  href: string;
  detailHref?: string;
  relatedResearchId?: string;
  relatedProjectId?: string;
};

export const newestFirst = (left: CatalogEntry, right: CatalogEntry) =>
  right.date.localeCompare(left.date) || left.id.localeCompare(right.id);

export function getProjectCards(locale: SiteLocale): CatalogEntry[] {
  return projects.map((project) => {
    const detailHref = project.detailSlug ? getDetailPath("project", locale, project.detailSlug) : undefined;
    return {
      ...project,
      title: project.title[locale],
      context: project.context[locale],
      summary: project.summary[locale],
      dateText: project.dateText[locale],
      tags: project.tags[locale],
      href: detailHref ?? getEntryAnchor("projects", locale, project.id),
      detailHref,
    };
  }).sort(newestFirst);
}

export async function getNoteCards(locale: SiteLocale): Promise<CatalogEntry[]> {
  const notes = await getCollection("notes", ({ data }) =>
    data.locale === locale && hasDetailRoute("note", locale, data.slug));
  const byUrl = new Map(notes.map(({ data }) => [localizedPath("note", locale, { slug: data.slug }), data]));

  const talksWithDetails = talks.map((talk): CatalogEntry => {
    const detailHref = talk.detailSlug ? getDetailPath("note", locale, talk.detailSlug) : undefined;
    const detail = detailHref ? byUrl.get(detailHref) : undefined;
    if (detailHref) byUrl.delete(detailHref);
    return {
      ...talk,
      category: "talk",
      title: talk.title[locale],
      context: talk.venue[locale],
      summary: talk.summary[locale],
      dateText: talk.dateText[locale],
      tags: talk.tags[locale],
      relatedResearchId: detail?.relatedResearchId ?? talk.relatedResearchId,
      relatedProjectId: detail?.relatedProjectId ?? talk.relatedProjectId,
      href: detailHref ?? getEntryAnchor("notes", locale, talk.id),
      detailHref,
    };
  });

  const noteCards = [...byUrl].map(([href, data]): CatalogEntry => ({
    ...data,
    id: data.slug,
    category: data.kind,
    date: data.date.toISOString().slice(0, 10),
    href,
    detailHref: href,
  }));
  return [...talksWithDetails, ...noteCards].sort(newestFirst);
}

export function getRelatedLinks(locale: SiteLocale, researchId?: string, projectId?: string) {
  const researchItem = research.find(({ id }) => id === researchId);
  const project = projects.find(({ id }) => id === projectId);
  return [
    ...(researchItem ? [{ title: researchItem.title[locale], href: getEntryAnchor("research", locale, researchItem.id) }] : []),
    ...(project ? [{ title: project.title[locale], href: getEntryAnchor("projects", locale, project.id) }] : []),
  ];
}
