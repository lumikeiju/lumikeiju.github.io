import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const options = { quality: 68, effort: 4 };
const checksum = (bytes: Buffer) => createHash("sha256").update(bytes).digest();

export async function cachedAvif(
  source: Buffer,
  width: number | undefined,
  cacheDir: string
): Promise<Buffer> {
  const resize = width ? { width, withoutEnlargement: true } : undefined;
  const key = createHash("sha256")
    .update(JSON.stringify({ resize, options, versions: sharp.versions }))
    .update(source)
    .digest("hex");
  const path = join(cacheDir, key);
  const cached = await readFile(path).catch(() => undefined);
  if (cached && cached.length > 32) {
    const bytes = cached.subarray(32);
    if (checksum(bytes).equals(cached.subarray(0, 32))) return bytes;
  }

  const image = sharp(source);
  if (resize) image.resize(resize);
  const bytes = await image.avif(options).toBuffer();
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await mkdir(cacheDir, { recursive: true });
    await writeFile(temporary, Buffer.concat([checksum(bytes), bytes]));
    await rename(temporary, path);
  } catch {
    await rm(temporary, { force: true }).catch(() => undefined);
  }
  return bytes;
}
