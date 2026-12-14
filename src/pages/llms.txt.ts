import type { APIRoute } from "astro";
import { internalProjects } from "../data/projects";
import { registry, projectHref, type RegistryEntry } from "../data/registry";
import { saarelai, workshops } from "../data/saarelai";
import { navigation, siteName } from "../data/site";
import { assertSafeHref } from "../lib/links";
import { absoluteUrl } from "../lib/urls";

/**
 * The only `llms.txt` for lumikeiju.dev. It indexes every registry project,
 * internal and external, then adds per-project details. External projects
 * own their `/<slug>/` paths on GitHub Pages, so this repository cannot serve
 * per-project files beneath them; everything lives here instead.
 */
export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL("https://lumikeiju.dev/");
  const resolveHref = (href: string): string => {
    assertSafeHref(href);
    return /^mailto:/i.test(href) ? href : absoluteUrl(href, origin);
  };
  const siteHref = (entry: RegistryEntry): string | null => {
    const href = projectHref(entry);
    return href ? resolveHref(href) : null;
  };
  const repoHref = (entry: RegistryEntry): string | null =>
    entry.repo ? resolveHref(entry.repo) : null;
  const statusLabel = (entry: RegistryEntry): string =>
    entry.status === "coming-soon" ? " (coming soon)" : "";

  const lines: string[] = [
    `# ${siteName}`,
    "",
    "> Personal website and project portfolio for Lumikeiju, featuring OpenStreetMap tools, maps, and open-source experiments.",
    "",
    "This is the shared index for projects listed on lumikeiju.dev, including projects hosted separately under the same domain.",
    "",
    "## Site",
    "",
    ...navigation.map(
      ({ label, path }) => `- [${label}](${resolveHref(path)})`
    ),
    `- [Sitemap](${resolveHref("/sitemap.xml")})`,
    "",
    "## Projects",
    "",
    "See Project details for summaries, resources, and links to individual Saarelai components.",
    ""
  ];

  for (const entry of registry) {
    const href = siteHref(entry) ?? repoHref(entry);
    const label = href ? `[${entry.name}](${href})` : entry.name;
    lines.push(`- ${label}${statusLabel(entry)}: ${entry.tagline}`);
  }
  lines.push("", "## Project details", "");

  for (const entry of registry) {
    const profile =
      entry.kind === "internal" ? internalProjects[entry.slug] : undefined;
    const projectSite = siteHref(entry);
    const repo = repoHref(entry);
    const profileLinks = (profile?.links ?? []).map((link) => ({
      ...link,
      href: resolveHref(link.href)
    }));

    lines.push(`### ${entry.name}`, "", entry.tagline, "");
    lines.push(`- Category: ${entry.category}`);
    if (entry.status === "coming-soon") lines.push("- Status: Coming soon");
    if (projectSite) {
      const siteLabel =
        entry.kind === "internal" ? "Project page" : "Project site";
      lines.push(`- ${siteLabel}: ${projectSite}`);
    }
    if (repo && !profileLinks.some((link) => link.href === repo)) {
      lines.push(`- GitHub repository: ${repo}`);
    }
    lines.push("");

    if (entry.slug === saarelai.slug) {
      for (const workshop of workshops) {
        lines.push(`#### ${workshop.name}`, "");
        for (const component of workshop.entries) {
          lines.push(
            `- [${component.name}](${siteHref(component)}): ${component.tagline}`
          );
        }
        lines.push("");
      }
    }
    if (!profile) continue;

    for (const paragraph of profile.summary) {
      lines.push(paragraph, "");
    }
    if (profile.stats.length > 0) {
      lines.push("#### Facts", "");
      for (const stat of profile.stats) {
        lines.push(`- ${stat.label}: ${stat.value}`);
      }
      lines.push("");
    }
    if (profileLinks.length > 0) {
      lines.push("#### Links", "");
      for (const link of profileLinks) {
        lines.push(`- [${link.label}](${link.href}): ${link.description}`);
      }
      lines.push("");
    }
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" }
  });
};
