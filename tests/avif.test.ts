import { expect, test } from "bun:test";
import {
  mkdtemp,
  readdir,
  rm,
  stat,
  utimes,
  writeFile
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { cachedAvif } from "../src/lib/avif";

const png = (background: string) =>
  sharp({ create: { width: 8, height: 8, channels: 3, background } })
    .png()
    .toBuffer();

async function withCache(run: (cacheDir: string) => Promise<void>) {
  const cacheDir = await mkdtemp(join(tmpdir(), "cached-avif-"));
  try {
    await run(cacheDir);
  } finally {
    await rm(cacheDir, { recursive: true, force: true });
  }
}

async function onlyEntry(cacheDir: string) {
  const entries = await readdir(cacheDir);
  expect(entries).toHaveLength(1);
  return join(cacheDir, entries[0]!);
}

test("reuses a warm cache entry without rewriting it", () =>
  withCache(async (cacheDir) => {
    const source = await png("red");
    const cold = await cachedAvif(source, undefined, cacheDir);
    const entry = await onlyEntry(cacheDir);
    await utimes(entry, 946684800, 946684800);
    const { mtimeMs } = await stat(entry);

    expect(await cachedAvif(Buffer.from(source), undefined, cacheDir)).toEqual(
      cold
    );
    expect(await onlyEntry(cacheDir)).toBe(entry);
    expect((await stat(entry)).mtimeMs).toBe(mtimeMs);
  }));

test("changing the source or width produces the corresponding AVIF", () =>
  withCache(async (cacheDir) => {
    const [red, blue] = await Promise.all([png("red"), png("blue")]);
    const original = await cachedAvif(red, undefined, cacheDir);
    const recolored = await cachedAvif(blue, undefined, cacheDir);
    const resized = await cachedAvif(red, 4, cacheDir);

    expect(await sharp(original).metadata()).toMatchObject({
      compression: "av1",
      width: 8
    });
    expect(await sharp(resized).metadata()).toMatchObject({
      compression: "av1",
      width: 4
    });
    const pixels = await sharp(recolored).removeAlpha().raw().toBuffer();
    expect(pixels[2]!).toBeGreaterThan(pixels[0]!);
    expect(await cachedAvif(red, undefined, cacheDir)).toEqual(original);
  }));

test("regenerates and repairs a corrupt cache entry", () =>
  withCache(async (cacheDir) => {
    const source = await png("red");
    const original = await cachedAvif(source, 4, cacheDir);
    const entry = await onlyEntry(cacheDir);
    const intact = await Bun.file(entry).bytes();
    await writeFile(entry, intact.slice(0, -1));

    const recovered = await cachedAvif(source, 4, cacheDir);
    expect(recovered).toEqual(original);
    expect(await Bun.file(await onlyEntry(cacheDir)).bytes()).toEqual(intact);
  }));
