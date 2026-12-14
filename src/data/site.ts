/**
 * Site-level constants and metadata for the lumikeiju.dev apex site.
 *
 * Project-specific facts live in `src/data/projects/<slug>.ts`. The site
 * homepage and the apex-level metadata pull from this file.
 */

export const siteName = "Lumikeiju.dev";
export const footerMotto = "Building with paper, pixels, and purpose.";

export const navigation = [
  { page: "home", path: "/", label: "Home", sitemapPriority: "1.0" },
  {
    page: "projects",
    path: "/projects/",
    label: "Projects",
    sitemapPriority: "0.9"
  },
  { page: "about", path: "/about/", label: "About", sitemapPriority: "0.7" }
] as const;

export const sitePreviewAlt = {
  home: `${siteName}: A glowing paper boat follows a winding mountain river toward a lantern.`,
  projects:
    "Projects: A miniature mountain town rises from the pages of an open atlas.",
  about:
    "About: A cartographer’s journal, compass and paper boat on a river map."
};

export const seasons = ["spring", "summer", "autumn", "winter"] as const;
export type Season = (typeof seasons)[number];
export const defaultSeason: Season = "summer";

/**
 * Apex theme color used for browser metadata on pages without a project color.
 */
export const siteThemeColor = "#031520";

/** localStorage key for the homepage seasonal background preference. */
export const seasonStorageKey = "lumikeiju-season";

/** localStorage key for the shared day/night background preference. */
export const backgroundTimeStorageKey = "lumikeiju-background-time";

export const githubHref = "https://github.com/Lumikeiju";
export const openStreetMapHref = "https://www.openstreetmap.org/user/Lumikeiju";

export const socialLinks = [
  {
    name: "Lumikeiju on GitHub",
    icon: "github",
    href: githubHref
  },
  {
    name: "Lumikeiju on GitLab",
    icon: "gitlab",
    href: "https://gitlab.com/Lumikeiju"
  },
  {
    name: "Lumikeiju on OpenStreetMap",
    icon: "osm",
    href: openStreetMapHref
  },
  {
    name: "Lumikeiju on the OpenStreetMap Community Forum",
    icon: "osm_forum",
    href: "https://community.openstreetmap.org/u/Lumikeiju"
  },
  {
    name: "Lumikeiju on the OpenStreetMap Wiki",
    icon: "osm_wiki",
    href: "https://wiki.openstreetmap.org/wiki/User:Lumikeiju"
  },
  {
    name: "Lumikeiju on Mastodon",
    icon: "mastodon",
    href: "https://en.osm.town/@Lumikeiju"
  },
  {
    name: "Lumikeiju on Wikimedia Commons",
    icon: "wikimedia",
    href: "https://commons.wikimedia.org/wiki/User:Lumikeiju"
  },
  {
    name: "Lumikeiju on Wikidata",
    icon: "wikidata",
    href: "https://www.wikidata.org/wiki/User:Lumikeiju"
  },
  {
    name: "Lumikeiju on Wikipedia",
    icon: "wikipedia",
    href: "https://en.wikipedia.org/wiki/User:Lumikeiju"
  },
  {
    name: "Lumikeiju on the HOT Tasking Manager",
    icon: "hot",
    href: "https://tasks.hotosm.org/users/Lumikeiju"
  },
  {
    name: "Lumikeiju on the OSM US Tasking Manager",
    icon: "website",
    href: "https://tasks.openstreetmap.us/users/Lumikeiju"
  },
  {
    name: "Lumikeiju on HDYC",
    icon: "hdyc",
    href: "https://hdyc.neis-one.org/?Lumikeiju"
  },
  {
    name: "Lumikeiju on OSMCha",
    icon: "website",
    href: "https://osmcha.org/?filters=%7B%22date__gte%22%3A%5B%7B%22label%22%3A%22%22%2C%22value%22%3A%22%22%7D%5D%2C%22users%22%3A%5B%7B%22label%22%3A%22Lumikeiju%22%2C%22value%22%3A%22Lumikeiju%22%7D%5D%7D"
  },
  {
    name: "Lumikeiju on Mapillary",
    icon: "mapillary",
    href: "https://www.mapillary.com/app/user/Lumikeiju"
  },
  {
    name: "Lumikeiju on KartaView",
    icon: "website",
    href: "https://kartaview.org/user/lumikeiju"
  }
] as const;
