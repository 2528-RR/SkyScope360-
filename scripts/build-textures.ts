import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { DataUtils } from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import sharp, { type SharpOptions } from 'sharp';

const sources = [
  {
    name: 'milkyway_2020_4k.exr',
    url: 'https://svs.gsfc.nasa.gov/vis/a000000/a004800/a004851/milkyway_2020_4k.exr',
    sha256: '2eb802d6e68d170b410f766c7fec07f7518619f6b6708fdc81e9302d93e74fdb',
  },
  {
    name: 'lroc_color_2k.jpg',
    url: 'https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg',
    sha256: 'f7130a1822681fa7512d7dcfd40db8c10b9ba4f06777910348698260ed7a2170',
  },
] as const;
const sourceDirectory = resolve('work/source');
const outputDirectory = resolve('public/textures');

async function getVerifiedSource(source: (typeof sources)[number]): Promise<Buffer> {
  const path = resolve(sourceDirectory, source.name);
  let bytes: Buffer;
  try {
    bytes = await readFile(path);
  } catch (error) {
    if (!isNodeError(error, 'ENOENT')) throw error;
    const response = await fetch(source.url, { signal: AbortSignal.timeout(240_000) });
    if (!response.ok) throw new Error(`NASA download failed (${response.status}): ${source.url}`);
    bytes = Buffer.from(await response.arrayBuffer());
    await mkdir(sourceDirectory, { recursive: true });
    await writeFile(path, bytes);
  }
  const actual = createHash('sha256').update(bytes).digest('hex');
  if (actual !== source.sha256) throw new Error(`Checksum mismatch for ${source.name}: expected ${source.sha256}, got ${actual}.`);
  return bytes;
}

function isNodeError(error: unknown, code: string): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
}

function linearToSrgb(value: number): number {
  const linear = Math.max(0, Math.min(1, value));
  const srgb = linear <= 0.0031308 ? linear * 12.92 : 1.055 * Math.pow(linear, 1 / 2.4) - 0.055;
  return Math.round(srgb * 255);
}

async function writeWebp(name: string, input: Buffer, options: SharpOptions, maxBytes: number): Promise<number> {
  for (const quality of [90, 86, 82, 78, 74, 70, 66]) {
    const output = await sharp(input, options).webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
    if (output.byteLength <= maxBytes) {
      await writeFile(resolve(outputDirectory, name), output);
      console.log(`${name}: ${output.byteLength} bytes WebP at quality ${quality}.`);
      return output.byteLength;
    }
  }
  throw new Error(`${name} exceeds the ${maxBytes}-byte budget at quality 66.`);
}

await mkdir(outputDirectory, { recursive: true });
const exr = await getVerifiedSource(sources[0]);
const exrBuffer = exr.buffer.slice(exr.byteOffset, exr.byteOffset + exr.byteLength) as ArrayBuffer;
const image = new EXRLoader().parse(exrBuffer);
const samples = image.data;
if (image.width !== 4096 || image.height !== 2048 || !samples || samples.length !== image.width * image.height * 4) {
  throw new Error(`Unexpected Milky Way EXR: ${image.width}x${image.height}, ${samples?.length ?? 0} samples.`);
}
const rgba = Buffer.allocUnsafe(image.width * image.height * 4);
for (let index = 0; index < samples.length; index += 4) {
  rgba[index] = linearToSrgb(DataUtils.fromHalfFloat(samples[index] ?? 0));
  rgba[index + 1] = linearToSrgb(DataUtils.fromHalfFloat(samples[index + 1] ?? 0));
  rgba[index + 2] = linearToSrgb(DataUtils.fromHalfFloat(samples[index + 2] ?? 0));
  rgba[index + 3] = Math.round(Math.max(0, Math.min(1, DataUtils.fromHalfFloat(samples[index + 3] ?? 1))) * 255);
}
// NASA's J2000 plate carrée is centered at RA 0h, Dec 0; RA increases leftward. Preserve this pixel orientation for the sky matrix.
await writeWebp('milkyway-4k.webp', rgba, { raw: { width: image.width, height: image.height, channels: 4 } }, 1536 * 1024);

const moon = await getVerifiedSource(sources[1]);
const moonMetadata = await sharp(moon).metadata();
if (moonMetadata.width !== 2048 || moonMetadata.height !== 1024) {
  throw new Error(`Unexpected Moon map dimensions: ${moonMetadata.width}x${moonMetadata.height}.`);
}
// NASA's source places the prime meridian (0° longitude) at the center column; keep the source orientation unchanged.
await writeWebp('moon-color-2k.webp', moon, {}, 600 * 1024);
