import type { APIRoute } from "astro";
import { internalSlugs } from "../data/registry";
import { saarelai } from "../data/saarelai";
import { navigation } from "../data/site";
import { absoluteUrl } from "../lib/urls";

const escapeXml = (value: string): string =>
  value.replace(
    /[<>&'\"]/g,
    (character) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;"
      })[character] ?? character
  );

/**
 * Static sitemap for the apex Lumikeiju site. Covers the public index pages
 * plus every internal project mini-page generated under `[slug]/index.astro`.
 * External project repos that are hosted separately maintain their own
 * sitemaps.
 */
export const GET: APIRoute = ({ site }) => {
  if (!site) {
    return new Response("", { status: 204 });
  }

  const publicPages = [
    ...[...navigation].sort((left, right) =>
      left.path.localeCompare(right.path)
    ),
    { path: saarelai.href, sitemapPriority: "0.8" },
    ...internalSlugs.map((slug) => ({
      path: `/${slug}/`,
      sitemapPriority: "0.8"
    }))
  ];
  const urls: string[] = publicPages.map(
    ({ path, sitemapPriority: priority }) => {
      const loc = absoluteUrl(path, site);
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    }
  );

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.join("\n") +
    `\n</urlset>\n`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" }
  });
};
