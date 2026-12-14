import { describe, expect, it } from 'vitest';
import { buildStarCatalog, parseCsv, type HYGRecord } from '../../scripts/build-star-data';

describe('star data pipeline', () => {
  it('parses quoted CSV values with commas, escaped quotes, and CRLF rows', () => {
    expect(parseCsv('name,note\r\nSirius,"a, bright star"\r\n"Star ""A""",quoted\r\n')).toEqual([
      ['name', 'note'],
      ['Sirius', 'a, bright star'],
      ['Star "A"', 'quoted'],
    ]);
  });

  it('filters to the naked-eye limit, defaults missing colour, retains catalog identifiers, and logs official designations', () => {
    const records: HYGRecord[] = [
      { id: '0', hip: '', hr: '', ra: '0', dec: '0', pmra: '0', pmdec: '0', mag: '-26.7', ci: '0.6', proper: 'Sol', bayer: '', flam: '', con: '' },
      { id: '32349', hip: '32349', hr: '2491', ra: '6.7525', dec: '-16.7161', pmra: '-546.01', pmdec: '-1223.08', mag: '-1.44', ci: '0.009', proper: 'Sirius', bayer: 'Alp', flam: '', con: 'CMa' },
      { id: '119', hip: '119', hr: '', ra: '1', dec: '2', pmra: '0', pmdec: '0', mag: '6.6', ci: '', proper: '', bayer: '', flam: '', con: 'And' },
      { id: '4', hip: '', hr: '4', ra: '3', dec: '4', pmra: '1', pmdec: '2', mag: '6.5', ci: '', proper: 'Example B', bayer: 'Bet2', flam: '7', con: 'Ori' },
    ];

    const built = buildStarCatalog(records, new Map([['CMa', 'Canis Majoris'], ['Ori', 'Orionis']]));
    expect(built.stars).toHaveLength(2);
    expect(built.missingColorCount).toBe(1);
    expect(built.stars[1]?.colorIndex).toBe(0.6);
    expect(built.stars[0]?.hip).toBe(32349);
    expect(built.stars[0]?.iauProperName).toBe('Sirius');
    expect(built.stars[1]?.iauProperName).toBeUndefined();
    expect(built.stars[0]?.bayerDesignation).toBe('Alpha Canis Majoris');
    expect(built.stars[1]?.bayerDesignation).toBe('Beta2 Orionis');
  });
});
