import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import sharp from "sharp";
import { registry } from "../src/data/registry";
import { navigation, siteName } from "../src/data/site";

const root = resolve(import.meta.dir, "..");
const width = 1536;
const maxTitleWidth = 1120;
const titleCenterY = 661;

function getTitle(slug: string): string {
  const page = navigation.find((entry) => entry.page === slug);
  if (page) return page.page === "home" ? siteName : page.label;

  const project = registry.find(
    (entry) => entry.kind === "internal" && entry.slug === slug
  );
  if (!project) throw new Error(`Unknown social artwork slug: ${slug}`);
  return project.name;
}

export async function renderSocial(slug: string): Promise<void> {
  const title = getTitle(slug)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  let fontSize = 104;
  const renderTitle = () =>
    sharp({
      text: {
        text: `<span foreground="#fff3d7">${title}</span>`,
        font: `Georgia Bold ${fontSize}`,
        fontfile:
          process.env.GEORGIA_BOLD_PATH ?? "C:/Windows/Fonts/georgiab.ttf",
        rgba: true,
        dpi: 72
      }
    })
      .png()
      .toBuffer({ resolveWithObject: true });

  let text = await renderTitle();
  while (text.info.width > maxTitleWidth && fontSize > 1) {
    fontSize = Math.max(
      1,
      Math.min(
        fontSize - 1,
        Math.floor((fontSize * maxTitleWidth) / text.info.width)
      )
    );
    text = await renderTitle();
  }
  if (text.info.width > maxTitleWidth) {
    throw new Error(`Social title cannot fit: ${slug}`);
  }

  const input = sharp(resolve(root, "docs/artwork/social", `${slug}.png`));
  const artwork = await input.metadata();
  if (artwork.width !== width || artwork.height !== 768) {
    throw new Error(`Social artwork must be 1536 × 768 px: ${slug}`);
  }

  const left = Math.round((width - text.info.width) / 2);
  const top = Math.round(titleCenterY - text.info.height / 2);
  const overlay = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${artwork.height}">
      <defs>
        <linearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#031322" stop-opacity="0"/>
          <stop offset=".47" stop-color="#031322" stop-opacity=".66"/>
          <stop offset="1" stop-color="#031322" stop-opacity=".98"/>
        </linearGradient>
      </defs>
      <rect y="436" width="${width}" height="332" fill="url(#shade)"/>
      <g stroke="#f2c580" fill="#f2c580" stroke-width="2">
        <path d="M${left - 175} 661h123 M${width - left + 52} 661h123"/>
        <path d="M${left - 42} 653l8 8-8 8-8-8z M${width - left + 42} 653l8 8-8 8-8-8z"/>
      </g>
    </svg>
  `);

  const output = resolve(root, "public/images", slug, "social.png");
  await mkdir(dirname(output), { recursive: true });
  await input
    .composite([{ input: overlay }, { input: text.data, left, top }])
    .png()
    .toFile(output);

  if (slug === "home") {
    await sharp(output)
      .resize(1280, 640)
      .jpeg({ quality: 92 })
      .toFile(resolve(root, "docs/artwork/social/github.jpg"));
  }
}

if (import.meta.main) {
  const slugs = process.argv.slice(2);
  if (slugs.length === 0) {
    throw new Error("Usage: bun scripts/render-social.ts <slug> [<slug> ...]");
  }
  slugs.forEach(getTitle);
  for (const slug of slugs) {
    await renderSocial(slug);
  }
}
