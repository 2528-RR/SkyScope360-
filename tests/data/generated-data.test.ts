import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

interface StarMetadataRow {
  0: number;
  1: string;
  2: string | null;
  3: string | null;
  4: string | null;
  5: number | null;
}

interface StarMetadata {
  entries: StarMetadataRow[];
}

interface ConstellationData {
  abbreviation: string;
  name: string;
  description: string;
  historyNote: string;
  mainStarIds: number[];
  lineSegments: [number, number][];
}

describe('generated star and constellation data', () => {
  it('meets the star count, brightness, pole, and binary-record budgets', async () => {
    const binary = new Uint8Array(await readFile(new URL('../../public/data/stars.bin', import.meta.url)));
    const metadataJson = await readFile(new URL('../../public/data/stars-meta.json', import.meta.url), 'utf8');
    const metadata = JSON.parse(metadataJson) as StarMetadata;
    const records = new DataView(binary.buffer, binary.byteOffset, binary.byteLength);
    const bytesPerRecord = 32;
    const stars = new Map<number, { magnitude: number; declinationDeg: number }>();

    expect(binary.byteLength % bytesPerRecord).toBe(0);
    expect(binary.byteLength).toBeLessThan(300 * 1024);
    expect(metadata.entries).toHaveLength(binary.byteLength / bytesPerRecord);
    expect(metadata.entries.length).toBeGreaterThanOrEqual(8000);
    expect(metadata.entries.length).toBeLessThanOrEqual(10000);

    for (let index = 0; index < binary.byteLength / bytesPerRecord; index += 1) {
      const offset = index * bytesPerRecord;
      stars.set(records.getUint32(offset, true), {
        declinationDeg: records.getFloat32(offset + 12, true),
        magnitude: records.getFloat32(offset + 24, true),
      });
    }

    const sirius = metadata.entries.find((row) => row[2] === 'Sirius');
    const polaris = metadata.entries.find((row) => row[2] === 'Polaris');
    expect(sirius).toBeDefined();
    expect(polaris).toBeDefined();
    expect(stars.get(sirius?.[0] ?? -1)?.magnitude).toBeCloseTo(-1.44, 2);
    expect(Math.abs(90 - (stars.get(polaris?.[0] ?? -1)?.declinationDeg ?? 0))).toBeLessThan(1);

    const brightestMagnitude = Math.min(...[...stars.values()].map((star) => star.magnitude));
    expect(brightestMagnitude).toBeCloseTo(-1.44, 2);
  });

  it('contains all 88 constellations with descriptions and only valid catalogue star IDs in line pairs', async () => {
    const binary = new Uint8Array(await readFile(new URL('../../public/data/stars.bin', import.meta.url)));
    const ids = new Set<number>();
    const view = new DataView(binary.buffer, binary.byteOffset, binary.byteLength);
    for (let offset = 0; offset < binary.byteLength; offset += 32) ids.add(view.getUint32(offset, true));

    const json = await readFile(new URL('../../public/data/constellations.json', import.meta.url), 'utf8');
    const data = JSON.parse(json) as { constellations: ConstellationData[] };
    expect(data.constellations).toHaveLength(88);
    expect(new Set(data.constellations.map((entry) => entry.abbreviation)).size).toBe(88);
    for (const constellation of data.constellations) {
      expect(constellation.name.length).toBeGreaterThan(0);
      expect(constellation.description.split('. ').filter(Boolean)).toHaveLength(2);
      expect(constellation.historyNote).toMatch(/^The IAU approved/);
      expect(constellation.mainStarIds.length).toBeGreaterThan(0);
      expect(constellation.lineSegments.length).toBeGreaterThan(0);
      for (const [from, to] of constellation.lineSegments) {
        expect(ids.has(from), `${constellation.abbreviation} source star ${from}`).toBe(true);
        expect(ids.has(to), `${constellation.abbreviation} destination star ${to}`).toBe(true);
      }
    }
  });

  it('contains NASA WebP textures at the specified dimensions and download budgets', async () => {
    const textures = [
      { file: 'milkyway-4k.webp', width: 4096, height: 2048, maxBytes: 1536 * 1024 },
      { file: 'moon-color-2k.webp', width: 2048, height: 1024, maxBytes: 600 * 1024 },
    ];
    for (const texture of textures) {
      const bytes = new Uint8Array(await readFile(new URL(`../../public/textures/${texture.file}`, import.meta.url)));
      const metadata = await sharp(bytes).metadata();
      expect(new TextDecoder().decode(bytes.subarray(0, 4))).toBe('RIFF');
      expect(new TextDecoder().decode(bytes.subarray(8, 12))).toBe('WEBP');
      expect(metadata.format).toBe('webp');
      expect(metadata.width).toBe(texture.width);
      expect(metadata.height).toBe(texture.height);
      expect(bytes.byteLength).toBeLessThanOrEqual(texture.maxBytes);
    }
  });
});
