import type { ProjectDetails, ProjectProfile } from "../project";
import { registry } from "../registry";
import { openstreetmap } from "./openstreetmap";
import { osmUsPwg } from "./osm-us-pwg";
import { shorelineBikeParking } from "./shoreline-bike-parking";
import { assertSafeHref } from "../../lib/links";

/**
 * Lookup table for every internal project page. Keys are the URL slugs used
 * by the dynamic `[slug]/index.astro` route and the registry.
 */
const detailsBySlug: Record<string, ProjectDetails> = {
  openstreetmap: openstreetmap,
  "osm-us-pwg": osmUsPwg,
  "shoreline-bike-parking": shorelineBikeParking
};

export const internalProjects: Record<string, ProjectProfile> = {};

for (const entry of registry) {
  if (entry.kind !== "internal") continue;
  const { slug, name, tagline, repo } = entry;
  if (!Object.hasOwn(detailsBySlug, slug)) {
    throw new Error(`Missing project details: ${slug}`);
  }
  const {
    repositoryDescription,
    links = [],
    leadAlt,
    gallery,
    ...details
  } = detailsBySlug[slug];
  if (leadAlt && !entry.image) throw new Error(`Missing lead artwork: ${slug}`);
  const lead = entry.image;
  const project: ProjectProfile = {
    ...details,
    images: lead
      ? [{ ...lead, alt: leadAlt ?? lead.alt }, ...gallery]
      : gallery,
    slug,
    name,
    tagline,
    links: [...links]
  };
  if (repositoryDescription) {
    if (!repo) throw new Error(`Missing registry repository: ${slug}`);
    project.links.unshift({
      kind: "repository",
      label: "View on GitHub",
      href: repo,
      description: repositoryDescription,
      primary: true
    });
  }
  for (const link of project.links) assertSafeHref(link.href);
  internalProjects[slug] = project;
}

for (const slug of Object.keys(detailsBySlug)) {
  if (!Object.hasOwn(internalProjects, slug)) {
    throw new Error(
      `Project details without an internal registry entry: ${slug}`
    );
  }
}
