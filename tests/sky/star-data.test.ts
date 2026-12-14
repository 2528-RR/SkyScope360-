import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { parseStarCatalogue, type StarMetadata } from '../../src/sky/starData';

describe('star catalogue browser loader', () => {
  it('decodes the compact binary records and metadata in matching order', async () => {
    const [binary, metadataJson] = await Promise.all([
      readFile(new URL('../../public/data/stars.bin', import.meta.url)),
      readFile(new URL('../../public/data/stars-meta.json', import.meta.url), 'utf8'),
    ]);
    const metadata = JSON.parse(metadataJson) as StarMetadata;
    const stars = parseStarCatalogue(binary.buffer.slice(binary.byteOffset, binary.byteOffset + binary.byteLength) as ArrayBuffer, metadata);
    expect(stars).toHaveLength(8920);
    const sirius = stars.find((star) => star.properName === 'Sirius');
    expect(sirius?.magnitude).toBeCloseTo(-1.44, 2);
    expect(sirius?.constellationCode).toBe('CMa');
    expect(sirius?.colorIndexBV).toBeCloseTo(0.009, 2);
  });

  it('rejects a truncated record and an ID mismatch instead of silently misaligning stars', () => {
    const metadata = { entries: [[2, 'Ori', null, null, null, null]] } as StarMetadata;
    expect(() => parseStarCatalogue(new ArrayBuffer(31), metadata)).toThrow(/multiple of 32/);
    expect(() => parseStarCatalogue(new ArrayBuffer(32), metadata)).toThrow(/ID mismatch/);
  });
});
