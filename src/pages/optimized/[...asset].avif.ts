import type { APIRoute, GetStaticPaths } from "astro";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ImageDescriptor } from "../../data/project";
import { internalProjects } from "../../data/projects";
import { workshops } from "../../data/saarelai";
import { registry } from "../../data/registry";
import { artworkVariant, artworkWidths, backgrounds } from "../../lib/artwork";
import { cachedAvif } from "../../lib/avif";

type Variant = { src: string; width?: number };

export const getStaticPaths = (() => {
  const variants = new Map<string, Variant>();
  function addArtwork(image: ImageDescriptor, detail = false) {
    for (const width of artworkWidths(image, detail)) {
      variants.set(artworkVariant(image, width), { src: image.src, width });
    }
  }
  for (const entry of [
    ...registry,
    ...workshops.flatMap(({ entries }) => entries)
  ]) {
    if (entry.image) addArtwork(entry.image);
  }
  for (const project of Object.values(internalProjects)) {
    for (const image of project.images) addArtwork(image, true);
  }
  for (const { asset } of backgrounds) {
    variants.set(asset, { src: `/images/${asset}.png` });
  }
  return Array.from(variants, ([asset, props]) => ({
    params: { asset },
    props
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<Variant> = async ({ props: { src, width } }) => {
  const source = await readFile(join("public", src));
  const bytes = await cachedAvif(source, width, join(".cache", "avif"));
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": "image/avif" }
  });
};
