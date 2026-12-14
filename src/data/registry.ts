/**
 * Canonical registry of every Lumikeiju project surfaced on the apex site.
 *
 * - `internal` entries get a dedicated mini-page at `lumikeiju.dev/<slug>/`
 *   generated from `src/data/projects/<slug>.ts`.
 * - `external` entries have their own home (separate Pages site or any other
 *   URL); the apex homepage links out to them and never generates a route at
 *   the same slug.
 *
 * Slug-collision rule: do **not** enable GitHub Pages on a repo whose slug
 * appears here as `internal`. The apex site is the source of truth for that
 * slug, and a project-repo Pages site would silently shadow it.
 *
 * Featured homepage projects are ordered by `homepagePriority`, not registry order.
 */

import { assertSafeHref } from "../lib/links";
import { projectArtwork, type ImageDescriptor } from "./project";
import { saarelai } from "./saarelai";
import { navigation } from "./site";

export type RegistryImage = ImageDescriptor & {
  position?: string;
};

export type RegistryEntry = {
  /** Display name shown on the homepage card. */
  name: string;
  /** URL slug; for internal entries this is the route under `lumikeiju.dev/`. */
  slug: string;
  /** One-line description used on the homepage card. */
  tagline: string;
  /** GitHub source link, when public. */
  repo?: string;
  /** Lifecycle marker. `coming-soon` suppresses the primary link. */
  status: "live" | "coming-soon";
  /** Short visual label used on the homepage atlas card. */
  category: string;
  /** Catalog artwork and the lead image on internal project pages. */
  image?: RegistryImage;
  /** Display order in the homepage feature row. */
  homepagePriority?: number;
} & (
  | {
      kind: "internal";
      /** Internal entries are always rendered as `/<slug>/`. */
      href?: never;
    }
  | {
      kind: "external";
      /** Absolute or apex-relative URL the homepage links to. Omit when `coming-soon`. */
      href?: string;
    }
);

export const registry: RegistryEntry[] = [
  {
    kind: "external",
    name: "Silmärin",
    slug: "silmarin",
    tagline: "Documentation and guides for Lumikeiju’s open-source projects.",
    repo: "https://github.com/lumikeiju/silmarin",
    href: "https://lumikeiju.dev/silmarin/",
    category: "Documentation",
    image: projectArtwork(
      "silmarin",
      "A folded-paper library with a glowing open book"
    ),
    homepagePriority: 4,
    status: "live"
  },
  saarelai,
  {
    kind: "external",
    name: "Pride Map",
    slug: "pride-map",
    tagline: "Interactive map of LGBTQ+ friendliness data in OpenStreetMap.",
    repo: "https://github.com/lumikeiju/pride-map",
    href: "https://lumikeiju.dev/pride-map/",
    category: "Data map",
    image: projectArtwork(
      "pride-map",
      "A miniature neighborhood map with glowing welcoming location markers"
    ),
    status: "live"
  },
  {
    kind: "internal",
    name: "OSM US PWG",
    slug: "osm-us-pwg",
    tagline:
      "Mapping tools and resources for the OSM US Pedestrian Working Group.",
    repo: "https://github.com/lumikeiju/osm-us-pwg",
    category: "Community",
    homepagePriority: 3,
    image: projectArtwork(
      "osm-us-pwg",
      "A paper streetscape with sidewalks, crossings, and connected walking routes"
    ),
    status: "live"
  },
  {
    kind: "internal",
    name: "OpenStreetMap",
    slug: "openstreetmap",
    tagline:
      "Guides, Overpass queries, map visualizations, userscripts, and artwork for OpenStreetMap.",
    repo: "https://github.com/lumikeiju/openstreetmap",
    category: "OSM resources",
    image: {
      ...projectArtwork(
        "openstreetmap",
        "A folded-paper globe with a location pin, surrounded by mapping tools"
      ),
      position: "center bottom"
    },
    status: "live"
  },
  {
    kind: "internal",
    name: "Shoreline Bike Parking",
    slug: "shoreline-bike-parking",
    tagline:
      "Archive of the City of Shoreline’s bicycle parking data for use in OpenStreetMap.",
    repo: "https://github.com/lumikeiju/shoreline-bike-parking",
    category: "Open data",
    image: projectArtwork(
      "shoreline-bike-parking",
      "An illustrative coastal paper map with bicycle racks and parking markers"
    ),
    status: "live"
  },
  {
    kind: "external",
    name: "Tarralappu",
    slug: "tarralappu",
    tagline:
      "Web front-end for generating images with AI models through OpenRouter.",
    repo: "https://github.com/lumikeiju/tarralappu",
    href: "https://lumikeiju.dev/tarralappu/",
    category: "Creative tool",
    image: projectArtwork(
      "tarralappu",
      "A paper image-generation workspace with a luminous gateway and image sheets"
    ),
    status: "live"
  },
  {
    kind: "external",
    name: "Orcaboros",
    slug: "orcaboros",
    tagline:
      "Conflate GTFS data with OpenStreetMap and prepare changes for review.",
    repo: "https://github.com/lumikeiju/orcaboros",
    href: "https://lumikeiju.dev/orcaboros/",
    category: "Transit tool",
    homepagePriority: 2,
    image: projectArtwork(
      "orcaboros",
      "A paper map pairs a bus stop with a nearby map marker and points to a checked folder",
      { width: 1536, height: 1024 }
    ),
    status: "live"
  },
  {
    kind: "external",
    name: "Sidewalk Spider",
    slug: "sidewalk-spider",
    tagline: "Connect sidewalks to their associated streets in OpenStreetMap.",
    category: "Web editor",
    image: projectArtwork(
      "sidewalk-spider",
      "A miniature street map with sidewalks joined to road segments"
    ),
    status: "coming-soon"
  },
  {
    kind: "external",
    name: "Kielisilta",
    slug: "kielisilta",
    tagline:
      "Convert geospatial datasets into OpenStreetMap-ready data with custom field mapping and reprojection.",
    category: "Data tool",
    image: projectArtwork(
      "kielisilta",
      "A paper bridge transforming source records into map-ready data"
    ),
    status: "coming-soon"
  }
];

export const internalSlugs = registry
  .filter(
    (entry): entry is RegistryEntry & { kind: "internal" } =>
      entry.kind === "internal"
  )
  .map((entry) => entry.slug);

if (new Set(registry.map((entry) => entry.slug)).size !== registry.length) {
  throw new Error("Project registry contains duplicate slugs.");
}

const reservedPageSlugs = new Set([
  "404",
  ...navigation.map(({ path }) => path.slice(1, -1)).filter(Boolean)
]);

for (const entry of registry) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) {
    throw new Error(`Invalid project slug: ${entry.slug}`);
  }
  if (reservedPageSlugs.has(entry.slug)) {
    throw new Error(`Project slug conflicts with a site route: ${entry.slug}`);
  }
  if (entry.kind === "external") {
    if (entry.status === "live" && !entry.href) {
      throw new Error(
        `Live external project is missing its URL: ${entry.slug}`
      );
    }
    if (entry.href) assertSafeHref(entry.href);
  }
  if (entry.repo) assertSafeHref(entry.repo);
  if (entry.homepagePriority !== undefined) {
    if (
      !Number.isInteger(entry.homepagePriority) ||
      entry.homepagePriority < 1
    ) {
      throw new Error(`Invalid homepage priority: ${entry.slug}`);
    }
    if (!entry.image) {
      throw new Error(`Featured project is missing its image: ${entry.slug}`);
    }
  }
}

export const projectHref = (entry: RegistryEntry): string | undefined =>
  entry.status === "coming-soon"
    ? undefined
    : entry.kind === "internal"
      ? `/${entry.slug}/`
      : entry.href;

export const featuredProjects = registry
  .filter(
    (entry): entry is RegistryEntry & { homepagePriority: number } =>
      entry.homepagePriority !== undefined
  )
  .sort((left, right) => left.homepagePriority - right.homepagePriority);

if (
  new Set(featuredProjects.map((entry) => entry.homepagePriority)).size !==
  featuredProjects.length
) {
  throw new Error("Project registry contains duplicate homepage priorities.");
}
