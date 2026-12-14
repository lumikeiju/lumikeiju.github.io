/// <reference types="bun" />

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp, { type Metadata } from "sharp";
import { registry, internalSlugs, projectHref } from "../src/data/registry";
import { saarelai, workshops } from "../src/data/saarelai";
import { internalProjects } from "../src/data/projects";
import { projectActions, type ImageDescriptor } from "../src/data/project";
import {
  defaultSeason,
  seasons,
  siteName,
  socialLinks
} from "../src/data/site";
import {
  assertSafeHref,
  externalLinkAttrs,
  isSafeHref
} from "../src/lib/links";

const root = resolve(import.meta.dir, "..");
const useBuiltSite = process.env.TEST_BUILT_SITE === "1";
let output = join(root, "dist");
let temporaryOutput: string | undefined;
const readOutput = (path: string) => readFileSync(join(output, path), "utf8");
const saarelaiSlug = "projects/saarelai";
const saarelaiPath = join(saarelaiSlug, "index.html");
const components = workshops.flatMap(({ entries }) => entries);
const indexablePages = [
  "home",
  "about",
  "projects",
  saarelaiSlug,
  ...internalSlugs
].map((slug) => ({
  slug,
  path: slug === "home" ? "index.html" : join(slug, "index.html"),
  route: slug === "home" ? "/" : `/${slug}/`
}));
const pagePaths = [...indexablePages.map(({ path }) => path), "404.html"];
const attributes = (tag: string) =>
  Object.fromEntries(
    [...tag.matchAll(/\s([\w:-]+)(?:="([^"]*)")?(?=\s|\/?>)/g)].map((match) => [
      match[1],
      match[2] ?? ""
    ])
  );

describe("link validation", () => {
  for (const href of [
    "https://example.org/path?q=1",
    "http://example.org/",
    "mailto:hello@example.org",
    "/projects/",
    "#main-content"
  ]) {
    test(`accepts ${href}`, () => expect(assertSafeHref(href)).toBe(href));
  }
  for (const href of [
    "",
    "javascript:alert(1)",
    "data:text/html,test",
    "//example.org",
    "/\\example.org",
    "/\n/example.org",
    " https://example.org",
    "https://",
    "https://user@example.org",
    "https://example.org\\path"
  ]) {
    test(`rejects ${JSON.stringify(href)}`, () => {
      expect(isSafeHref(href)).toBe(false);
      expect(() => assertSafeHref(href)).toThrow("Unsafe link URL");
    });
  }
  test("only HTTP(S) links open new tabs", () => {
    expect(externalLinkAttrs("https://example.org")).toEqual({
      target: "_blank",
      rel: "noopener noreferrer"
    });
    expect(externalLinkAttrs("/projects/").target).toBeUndefined();
    expect(
      externalLinkAttrs("mailto:hello@example.org").target
    ).toBeUndefined();
  });
});

describe("project actions", () => {
  const repository = {
    kind: "repository" as const,
    label: "View Repository",
    href: "https://github.com/example/project",
    description: "Browse the source code.",
    primary: true
  };
  const docs = { ...repository, label: "Docs", href: "/docs/", primary: false };
  const demo = { ...docs, label: "Demo", href: "/demo/" };

  test("promotes the primary action without reordering the reference list", () => {
    const links = [docs, repository, demo];
    expect(projectActions(links)).toEqual([repository, docs, demo]);
    expect(links).toEqual([docs, repository, demo]);
  });

  test("falls back to the first action and handles empty projects", () => {
    expect(projectActions([docs, demo])).toEqual([docs, demo]);
    expect(projectActions([])).toEqual([]);
  });
});

describe("registry and image metadata", () => {
  test("internal registry and profiles agree", () => {
    expect([...internalSlugs].sort()).toEqual(
      Object.keys(internalProjects).sort()
    );
    expect(new Set(registry.map((entry) => entry.slug)).size).toBe(
      registry.length
    );
  });
  for (const entry of registry) {
    if (entry.kind !== "internal") continue;
    test(`${entry.slug} uses registry identity and repository URLs`, () => {
      const profile = internalProjects[entry.slug];
      expect(profile).toMatchObject({
        name: entry.name,
        slug: entry.slug,
        tagline: entry.tagline
      });
      for (const link of profile.links) {
        if (link.kind === "repository") expect(entry.repo).toBe(link.href);
      }
    });
  }
  test("Saarelai links to its nested catalog and components link to GitHub directories", () => {
    expect(registry).toContainEqual(saarelai);
    expect(saarelai.kind).toBe("external");
    expect(projectHref(saarelai)).toBe("/projects/saarelai/");
    expect(saarelai.repo).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/);
    expect(new Set(components.map(({ slug }) => slug)).size).toBe(21);
    expect(components).toHaveLength(21);
    for (const entry of components) {
      expect(entry.image?.src).toBe(`/images/saarelai/${entry.slug}.png`);
      expect(entry.kind).toBe("external");
      expect(projectHref(entry)).toMatch(
        /^https:\/\/github\.com\/[^/]+\/[^/]+\/tree\/[^/]+\/[^/]+/
      );
    }
  });
  test("coming-soon entries never expose a project destination", () => {
    const live = registry.find((entry) => entry.slug === "silmarin")!;
    expect(projectHref(live)).toBe("https://lumikeiju.dev/silmarin/");
    expect(projectHref({ ...live, status: "coming-soon" })).toBeUndefined();
    expect(
      projectHref(registry.find((entry) => entry.slug === "openstreetmap")!)
    ).toBe("/openstreetmap/");
  });
  const images = [
    ...[...registry, ...components]
      .map((entry) => entry.image)
      .filter((image) => image !== undefined),
    ...Object.values(internalProjects).flatMap((profile) => profile.images)
  ];
  for (const [index, image] of images.entries()) {
    test(`image ${index + 1} has accurate dimensions: ${image.src}`, async () => {
      const metadata = await sharp(join(root, "public", image.src)).metadata();
      expect(image.width).toBe(metadata.width);
      expect(image.height).toBe(metadata.height);
      expect(image.alt.trim().length).toBeGreaterThan(0);
    });
  }
});

describe("built site", () => {
  const imageMetadata = new Map<string, Promise<Metadata>>();
  const readImageMetadata = (path: string) => {
    let metadata = imageMetadata.get(path);
    if (!metadata) {
      metadata = sharp(join(output, path)).metadata();
      imageMetadata.set(path, metadata);
    }
    return metadata;
  };

  beforeAll(async () => {
    if (useBuiltSite) return;
    temporaryOutput = mkdtempSync(join(tmpdir(), "lumikeiju-site-test-"));
    output = temporaryOutput;
    const build = Bun.spawn(
      [process.execPath, "run", "astro", "build", "--outDir", output],
      { cwd: root, stdout: "inherit", stderr: "inherit" }
    );
    const exitCode = await build.exited;
    if (exitCode !== 0) {
      throw new Error(`Astro build failed with exit code ${exitCode}`);
    }
  }, 120_000);

  afterAll(() => {
    if (temporaryOutput) {
      rmSync(temporaryOutput, { recursive: true });
    }
  });

  for (const project of Object.values(internalProjects)) {
    test(`${project.slug} renders each profile image once with alternative text`, () => {
      const html = readOutput(join(project.slug, "index.html"));
      const images = [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) =>
        attributes(tag)
      );
      expect(images.map((image) => image.src).sort()).toEqual(
        project.images.map((image) => image.src).sort()
      );
      for (const image of images) {
        expect(image.alt.trim().length).toBeGreaterThan(0);
      }
    });
  }

  for (const path of pagePaths) {
    test(`${path} distinguishes the active section from the current page`, () => {
      const nav = readOutput(path).match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)?.[0];
      expect(nav).toBeDefined();
      const links = [...nav!.matchAll(/<a\b[^>]*>/g)].map(([tag]) =>
        attributes(tag)
      );
      const current = links.filter((link) => link["aria-current"] === "page");
      const highlighted = links.filter((link) =>
        link.class?.split(/\s+/).includes("is-current")
      );
      const isDetail =
        path === saarelaiPath ||
        internalSlugs.some((slug) => path === join(slug, "index.html"));
      const pageHref =
        "/" + path.replaceAll("\\", "/").replace(/index\.html$/, "");
      const expected = isDetail || path === "404.html" ? [] : [pageHref];
      expect(current.map((link) => link.href)).toEqual(expected);
      expect(
        links
          .filter((link) => link["aria-current"] === "true")
          .map((link) => link.href)
      ).toEqual(isDetail ? ["/projects/"] : []);
      expect(highlighted.map((link) => link.href)).toEqual(
        isDetail ? ["/projects/"] : expected
      );
    });

    test(`${path} has valid landmarks, links, and intrinsic image dimensions`, async () => {
      const html = readOutput(path);
      expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com/i);
      const main = html.match(/<main\b[^>]*>/g);
      expect(main).toHaveLength(1);
      expect(attributes(main![0]).id).toBe("main-content");
      expect(attributes(main![0]).tabindex).toBe("-1");
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      for (const [aside] of html.matchAll(/<aside\b[^>]*>[\s\S]*?<\/aside>/g)) {
        expect(aside).not.toContain("<h1");
      }
      const firstAnchor = html.match(/<a\b[^>]*>/)![0];
      expect(attributes(firstAnchor).href).toBe("#main-content");
      expect(html).toContain(
        'title="LLM-friendly summary of Lumikeiju.dev and its projects" href="/llms.txt"'
      );
      for (const match of html.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)) {
        const attrs = attributes(match[1]);
        const notices = match[2].match(/\(opens in a new tab\)/g) ?? [];
        expect(notices).toHaveLength(attrs.target === "_blank" ? 1 : 0);
        expect(isSafeHref(attrs.href)).toBe(true);
        if (attrs.target === "_blank") {
          expect(attrs.rel).toContain("noopener");
          expect(attrs.rel).toContain("noreferrer");
        }
        if (attrs.href.startsWith("/") && !attrs.href.includes("#")) {
          expect(existsSync(join(output, attrs.href, "index.html"))).toBe(true);
        }
      }
      for (const match of html.matchAll(/<img\b[^>]*>/g)) {
        const attrs = attributes(match[0]);
        expect(attrs.alt).toBeDefined();
        const metadata = await readImageMetadata(attrs.src);
        expect(Number(attrs.width)).toBe(metadata.width);
        expect(Number(attrs.height)).toBe(metadata.height);
      }
    });
  }
  test("collection counts include their units as text", () => {
    for (const [page, count, unit] of [
      ["about", socialLinks.length, "link"],
      ["projects", registry.length, "project"]
    ] as const) {
      const html = readOutput(join(page, "index.html"));
      const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      expect(text).toContain(
        `${String(count).padStart(2, "0")} ${unit}${count === 1 ? "" : "s"}`
      );
    }
  });
  const cardGrid = (path: string, gridClass: string) =>
    [...readOutput(path).matchAll(/(<ul\b[^>]*>)([\s\S]*?)<\/ul>/g)].find(
      ([, tag]) => attributes(tag).class?.split(/\s+/).includes(gridClass)
    )![2];
  const cardImages = (card: string) =>
    [...card.matchAll(/<img\b[^>]*>/g)].map(([tag]) => {
      const { src, alt } = attributes(tag);
      return { src, alt };
    });
  const cardLinks = (card: string) =>
    [...card.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)].map(
      ([, tag, content]) => ({ attrs: attributes(tag), content })
    );
  const cardHeading = (card: string) =>
    card.match(/<h3\b[^>]*>([^<]+)<\/h3>/)?.[1];
  const cardText = (card: string) =>
    card
      .replace(/<[^>]+>/g, " ")
      .replace(/&#(?:39|x27);/gi, "'")
      .replaceAll("&amp;", "&");

  test("featured cards follow homepage priority and link their content as a unit", () => {
    const grid = cardGrid("index.html", "featured__grid");
    const cards = [...grid.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)];
    const featured = registry
      .filter((entry) => entry.homepagePriority !== undefined)
      .sort((left, right) => left.homepagePriority! - right.homepagePriority!);
    expect(cards.map(([, card]) => cardHeading(card))).toEqual(
      featured.map(({ name }) => name)
    );
    for (const [index, [, card]] of cards.entries()) {
      const entry = featured[index];
      const href = projectHref(entry);
      const { image } = entry;
      const links = cardLinks(card);
      expect(links.map(({ attrs }) => attrs.href)).toEqual(href ? [href] : []);
      const content = links[0]?.content ?? card;
      expect(cardHeading(content)).toBe(entry.name);
      expect(cardText(content)).toContain(entry.category);
      expect(cardText(content)).toContain(entry.tagline);
      expect(cardImages(card)).toEqual(
        image ? [{ src: image.src, alt: "" }] : []
      );
      expect(cardImages(content)).toEqual(cardImages(card));
      if (href) {
        expect<string | undefined>(links[0].attrs.target).toBe(
          externalLinkAttrs(href).target
        );
      }
    }
  });

  test("catalog cards show informative artwork and separate project and source actions", () => {
    const grid = cardGrid(join("projects", "index.html"), "project-grid");
    const cards = [...grid.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
    expect(cards).toHaveLength(registry.length);
    for (const [, card] of cards) {
      const entry = registry.find(({ name }) => name === cardHeading(card))!;
      const { name, image, repo } = entry;
      const href = projectHref(entry);
      const links = cardLinks(card);
      expect(cardText(card)).toContain(entry.category);
      expect(cardImages(card)).toEqual(
        image ? [{ src: image.src, alt: image.alt }] : []
      );
      expect(links.map(({ attrs }) => attrs.href)).toEqual(
        [href, repo].filter((url) => url !== undefined)
      );
      expect(cardText(card).includes("Coming soon")).toBe(
        entry.status === "coming-soon"
      );
      const primaryLabel =
        entry.kind === "internal" ? "Open project page" : "Visit project";
      for (const link of links) {
        expect(cardText(link.content)).toContain(name);
        expect(cardHeading(link.content)).toBeUndefined();
        expect(cardImages(link.content)).toHaveLength(0);
        expect(cardText(link.content)).toContain(
          link.attrs.href === href ? primaryLabel : "GitHub"
        );
      }
    }
  });
  test("Saarelai groups component cards by workshop and links to their directories", () => {
    const html = readOutput(saarelaiPath);
    const sections = [
      ...html.matchAll(/(<section\b[^>]*>)([\s\S]*?)<\/section>/g)
    ].filter(([, tag]) =>
      attributes(tag).class?.split(/\s+/).includes("project-collection")
    );
    expect(
      sections.map(([, tag]) => attributes(tag)["aria-labelledby"])
    ).toEqual(workshops.map(({ slug }) => slug));
    for (const [index, [, , section]] of sections.entries()) {
      const workshop = workshops[index];
      const heading = section.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1];
      expect(cardText(heading ?? "").trim()).toBe(workshop.name);
      const count = workshop.entries.length;
      expect(cardText(section).replace(/\s+/g, " ")).toContain(
        `${String(count).padStart(2, "0")} component${count === 1 ? "" : "s"}`
      );
      const cards = [
        ...section.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)
      ];
      expect(cards.map(([, card]) => cardHeading(card))).toEqual(
        workshop.entries.map(({ name }) => name)
      );
      for (const [index, [, card]] of cards.entries()) {
        const entry = workshop.entries[index];
        expect(cardLinks(card).map(({ attrs }) => attrs.href)).toContain(
          projectHref(entry)!
        );
      }
    }
  });
  test("retired plugin URLs redirect to the Saarelai Plugins section", () => {
    expect(readOutput(saarelaiPath)).toContain('id="plugins"');
    for (const slug of ["arkki-snappi", "improve-node"]) {
      const redirect = readOutput(join(slug, "index.html"));
      const refresh = redirect.match(/<meta\b[^>]*http-equiv="refresh"[^>]*>/i);
      expect(attributes(refresh![0]).content).toBe(
        `0;url=${saarelai.href}#plugins`
      );
      expect(redirect).toContain(`href="${saarelai.href}#plugins"`);
    }
  });
  test("no component subpages are emitted", () => {
    for (const slug of ["arkki-snappi", "improve-node"]) {
      expect(existsSync(join(output, "projects", slug, "index.html"))).toBe(
        false
      );
    }
    for (const { slug, entries } of workshops) {
      for (const entry of entries) {
        const directoryId = new URL(projectHref(entry)!).pathname
          .split("/")
          .filter(Boolean)
          .at(-1)!;
        expect(
          existsSync(
            join(output, saarelaiSlug, slug, directoryId, "index.html")
          )
        ).toBe(false);
      }
    }
  });
  test("central llms.txt covers every project and has no obsolete internal endpoints", () => {
    const text = readOutput("llms.txt");
    const siteLinks = text.split("## Projects")[0];
    for (const path of ["/", "/about/", "/projects/", "/sitemap.xml"]) {
      expect(siteLinks).toContain(`](https://lumikeiju.dev${path})`);
    }
    for (const entry of registry) {
      expect(text).toContain(`### ${entry.name}`);
      expect(text).toContain(entry.tagline);
      const href = projectHref(entry) ?? entry.repo;
      if (href) {
        expect(text).toContain(
          `[${entry.name}](${new URL(href, "https://lumikeiju.dev/").href})`
        );
      }
      if (entry.status === "coming-soon") {
        expect(text).toContain(` (coming soon): ${entry.tagline}`);
      }
    }
    for (const slug of [...internalSlugs, saarelaiSlug]) {
      expect(existsSync(join(output, slug, "llms.txt"))).toBe(false);
    }
  });
  test("central llms.txt lists Saarelai components under their workshops", () => {
    const projectDetails = readOutput("llms.txt").split(/^### /m);
    const details = projectDetails.find((section) =>
      section.startsWith(`${saarelai.name}\n`)
    );
    expect(details).toBeDefined();
    const workshopDetails = details!.split(/^#### /m).slice(1);
    expect(workshopDetails.map((section) => section.split("\n")[0])).toEqual(
      workshops.map(({ name }) => name)
    );
    for (const [index, { entries }] of workshops.entries()) {
      for (const entry of entries) {
        expect(workshopDetails[index]).toContain(
          `[${entry.name}](${projectHref(entry)})`
        );
      }
    }
  });
  test("sitemap only indexes rendered public pages", () => {
    const locations = [
      ...readOutput("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)
    ].map((match) => match[1]);
    expect(locations.sort()).toEqual(
      indexablePages.map(({ route }) => `https://lumikeiju.dev${route}`).sort()
    );
    expect(readOutput("robots.txt")).toContain(
      "Sitemap: https://lumikeiju.dev/sitemap.xml"
    );
  });
  test("404 is noindex and does not advertise a page URL or structured data", () => {
    const html = readOutput("404.html");
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('property="og:url"');
    expect(html).not.toContain("application/ld+json");
  });
  test("structured data identifies the canonical site and individual pages", () => {
    for (const { slug, path } of indexablePages) {
      const html = readOutput(path);
      const json = html.match(
        /<script type="application\/ld\+json">([^<]+)<\/script>/
      )?.[1];
      expect(json).toBeDefined();
      const data = JSON.parse(json!);
      const home = slug === "home";
      expect(data["@type"]).toBe(home ? "WebSite" : "WebPage");
      expect(data.name).toBe(
        home ? siteName : html.match(/<title>([^<]+)<\/title>/)?.[1]
      );
      expect(data.url).toBe(
        html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
      );
      expect(html).toContain(`property="og:url" content="${data.url}"`);
      expect(data.sameAs).toBeUndefined();
      expect(data.isPartOf).toEqual(
        home
          ? undefined
          : {
              "@type": "WebSite",
              name: siteName,
              url: "https://lumikeiju.dev/"
            }
      );
    }
  });
  for (const { slug, path } of indexablePages) {
    const isSaarelai = slug === saarelaiSlug;
    const height = isSaarelai ? 864 : 768;
    test(`${path} shares its own 1536×${height} PNG on Open Graph and Twitter`, async () => {
      const imagePath = isSaarelai
        ? "/images/saarelai/project_saarelai.png"
        : `/images/${slug}/social.png`;
      const imageUrl = `https://lumikeiju.dev${imagePath}`;
      const tags = [...readOutput(path).matchAll(/<meta\b[^>]*>/g)].map(
        ([tag]) => attributes(tag)
      );
      const content = (attribute: "property" | "name", key: string) => {
        const matches = tags.filter((tag) => tag[attribute] === key);
        expect(matches).toHaveLength(1);
        return matches[0].content;
      };

      expect(content("property", "og:image")).toBe(imageUrl);
      expect(content("name", "twitter:image")).toBe(imageUrl);
      const alt = content("property", "og:image:alt");
      expect(alt).toMatch(/\S/);
      expect(content("name", "twitter:image:alt")).toBe(alt);
      expect(content("property", "og:image:type")).toBe("image/png");

      const image = await readImageMetadata(imagePath);
      expect(image).toMatchObject({ format: "png", width: 1536, height });
      expect(content("property", "og:image:width")).toBe(String(image.width));
      expect(content("property", "og:image:height")).toBe(String(image.height));
    });
  }
  test("seasonal backgrounds are referenced by the built site and emitted", async () => {
    const html = readOutput("index.html");
    const stylesheets = [...html.matchAll(/<link\b[^>]*>/g)]
      .map((match) => attributes(match[0]))
      .filter(
        (attrs) => attrs.rel === "stylesheet" && attrs.href.startsWith("/")
      )
      .map((attrs) => readOutput(attrs.href));
    expect(stylesheets.length).toBeGreaterThan(0);
    const backgrounds = stylesheets.flatMap(
      (css) => css.match(/background-image\s*:[^;{}]+/g) ?? []
    );
    const buttons = [
      ...html.matchAll(/<button\b[^>]*data-season="[^"]+"[^>]*>/g)
    ].map(([tag]) => attributes(tag));
    expect(buttons.map((button) => button["data-season"])).toEqual([
      ...seasons
    ]);
    expect(
      buttons
        .filter((button) => button.tabindex === "0")
        .map((button) => button["data-season"])
    ).toEqual([defaultSeason]);
    expect(
      buttons
        .filter((button) => button["aria-checked"] === "true")
        .map((button) => button["data-season"])
    ).toEqual([defaultSeason]);
    for (const season of seasons) {
      for (const time of ["light", "dark"]) {
        const name = `background_${season}_${time}`;
        const pngPath = `/images/home/${name}.png`;
        const avifPath = `/optimized/home/${name}.avif`;
        expect(backgrounds.some((value) => value.includes(pngPath))).toBe(true);
        expect(backgrounds.some((value) => value.includes(avifPath))).toBe(
          true
        );
        const [original, png, avif] = await Promise.all([
          sharp(join(root, "public", pngPath)).metadata(),
          readImageMetadata(pngPath),
          readImageMetadata(avifPath)
        ]);
        const dimensions = { width: original.width, height: original.height };
        expect(png).toMatchObject({ ...dimensions, format: "png" });
        expect(avif).toMatchObject({
          ...dimensions,
          format: "heif",
          compression: "av1"
        });
      }
    }
  });
  const artworkPages: [string, (ImageDescriptor | undefined)[]][] = [
    [
      "index.html",
      registry
        .filter((entry) => entry.homepagePriority !== undefined)
        .map((entry) => entry.image)
    ],
    [join("projects", "index.html"), registry.map((entry) => entry.image)],
    [saarelaiPath, components.map((entry) => entry.image)],
    ...Object.values(internalProjects).map(
      (project): [string, ImageDescriptor[]] => [
        join(project.slug, "index.html"),
        project.images
      ]
    )
  ];
  for (const [path, artwork] of artworkPages) {
    test(`${path} serves responsive AVIF artwork with original PNG fallbacks`, async () => {
      const html = readOutput(path);
      const images = [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) =>
        attributes(tag)
      );
      const pictures = [
        ...html.matchAll(
          /<picture\b[^>]*>\s*(<source\b[^>]*>)\s*(<img\b[^>]*>)\s*<\/picture>/g
        )
      ].map(([, source, fallback]) => ({
        source: attributes(source),
        fallback: attributes(fallback)
      }));
      for (const image of artwork) {
        if (!image) continue;
        const fallbacks = images.filter(({ src }) => src === image.src);
        expect(fallbacks.length).toBeGreaterThan(0);
        if (image.width < 384) continue;
        expect((await readImageMetadata(image.src)).format).toBe("png");

        const responsive = pictures.filter(
          ({ fallback }) => fallback.src === image.src
        );
        expect(responsive).toHaveLength(fallbacks.length);
        for (const { source } of responsive) {
          expect(source.type).toBe("image/avif");
          expect(source.sizes).toMatch(/\S/);
          expect(source.srcset).toMatch(/\S/);
          const widths = new Set<number>();
          for (const [index, candidate] of source.srcset.split(",").entries()) {
            const variant = candidate
              .trim()
              .match(/^(\/[^/\s][^\s]*\.avif)\s+(\d+)w$/);
            expect(variant).not.toBeNull();
            const [, variantPath, descriptor] = variant!;
            const width = Number(descriptor);
            if (index === 0) expect(width).toBe(384);
            expect(width).toBeGreaterThanOrEqual(384);
            expect(width).toBeLessThanOrEqual(image.width);
            expect(widths.has(width)).toBe(false);
            widths.add(width);
            const metadata = await readImageMetadata(variantPath);
            expect(metadata).toMatchObject({
              format: "heif",
              compression: "av1",
              width
            });
            expect(metadata.height).toBeLessThanOrEqual(image.height);
          }
          expect(Math.max(...widths)).toBeGreaterThanOrEqual(
            Math.min(image.width, 1152)
          );
        }
      }
    });
  }
  test("package and latest released changelog versions agree", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf8");
    expect(changelog.match(/^## v([\d.]+) /m)?.[1]).toBe(pkg.version);
  });
});
