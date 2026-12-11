import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { artifactKinds } from "./data/artifacts";

const locale = z.enum(["en", "zh-cn", "zh-hk"]);
const localized = z.object({ en: z.string(), "zh-cn": z.string(), "zh-hk": z.string() });
const artifact = z.object({
  kind: z.enum(artifactKinds),
  label: localized.optional(),
  href: z.union([z.string(), localized.partial()]),
  originalLang: locale.optional(),
  download: z.boolean().optional(),
});
const detailSchema = z.object({
  title: z.string(),
  description: z.string(),
  summary: z.string(),
  dateText: z.string(),
  date: z.coerce.date(),
  locale,
  translationKey: z.string().min(1),
  slug: z.string().min(1).regex(/^[^/]+$/),
  context: z.string().optional(),
  featured: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  artifacts: z.array(artifact).default([]),
  relatedResearchId: z.string().optional(),
  relatedProjectId: z.string().optional(),
});

function detailLoader(collection: "projects" | "notes") {
  return glob({
    pattern: "**/*.md",
    base: `./src/content/${collection}`,
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  });
}

export const collections = {
  projects: defineCollection({ loader: detailLoader("projects"), schema: detailSchema }),
  notes: defineCollection({
    loader: detailLoader("notes"),
    schema: detailSchema.extend({ kind: z.enum(["note", "talk"]).default("note") }),
  }),
};
