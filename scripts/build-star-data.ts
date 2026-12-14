import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { argv } from 'node:process';
import { pathToFileURL } from 'node:url';

const HYG_COMMIT = 'c7f7f883fe678cc7680169a50ccd7dcc49b060ce';
const D3_COMMIT = '7e720a3de062059d4c5400a379146a601d9010e0';
const HYG_SHA256 = 'd9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd';
const D3_LINES_SHA256 = '294f66bef5d5cf50b1e17f16d2efa1d97a15131612c68dd935adef6e7373e13c';
const D3_NAMES_SHA256 = 'ab4ae692027cbc042c0d6791a84456a65eb7c55656107fd00c58ff6e55d4d8b2';

export interface HYGRecord {
  id: string;
  hip: string;
  hr: string;
  ra: string;
  dec: string;
  pmra: string;
  pmdec: string;
  mag: string;
  ci: string;
  proper: string;
  bayer: string;
  flam: string;
  con: string;
}

export interface StarRecord {
  id: number;
  hip: number;
  hr: number | null;
  raHours: number;
  decDeg: number;
  pmRaCosDecMasPerYear: number;
  pmDecMasPerYear: number;
  magnitude: number;
  colorIndex: number;
  constellation: string;
  iauProperName?: string;
  bayerDesignation?: string;
  flamDesignation?: string;
}

interface D3Feature {
  id: string;
  properties: { name: string; gen: string; en?: string };
  geometry: { type: 'MultiLineString'; coordinates: number[][][] };
}

interface UnitPoint {
  x: number;
  y: number;
  z: number;
}

const GREEK_NAMES: Record<string, string> = {
  Alp: 'Alpha', Bet: 'Beta', Gam: 'Gamma', Del: 'Delta', Eps: 'Epsilon', Zet: 'Zeta', Eta: 'Eta', The: 'Theta',
  Iot: 'Iota', Kap: 'Kappa', Lam: 'Lambda', Mu: 'Mu', Nu: 'Nu', Xi: 'Xi', Omi: 'Omicron', Pi: 'Pi',
  Rho: 'Rho', Sig: 'Sigma', Tau: 'Tau', Ups: 'Upsilon', Phi: 'Phi', Chi: 'Chi', Psi: 'Psi', Ome: 'Omega',
};

/** Parse CSV with quoted commas, escaped quote characters, CRLF, and trailing newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index] ?? '';
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field.length === 0) {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(field);
      field = '';
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }

  if (quoted) throw new Error('Invalid HYG CSV: unterminated quoted field.');
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((value) => value.length > 0)) rows.push(row);
  }
  return rows;
}

export function hygRecordsFromCsv(text: string): HYGRecord[] {
  const [header, ...rows] = parseCsv(text);
  if (!header || !rows.length) throw new Error('HYG CSV is empty or missing its header.');
  const index = new Map(header.map((field, position) => [field, position]));
  const required = ['id', 'hip', 'hr', 'ra', 'dec', 'pmra', 'pmdec', 'mag', 'ci', 'proper', 'bayer', 'flam', 'con'];
  const missing = required.filter((field) => !index.has(field));
  if (missing.length) throw new Error(`HYG CSV is missing required columns: ${missing.join(', ')}.`);

  return rows.map((cells, rowIndex) => {
    const get = (field: string): string => cells[index.get(field) ?? -1] ?? '';
    const record = Object.fromEntries(required.map((field) => [field, get(field)])) as unknown as HYGRecord;
    if (!Number.isInteger(Number(record.id))) throw new Error(`HYG row ${rowIndex + 2} has an invalid internal ID.`);
    return record;
  });
}

export function buildStarCatalog(records: HYGRecord[], genitives: Map<string, string> = new Map()): { stars: StarRecord[]; missingColorCount: number } {
  const stars: StarRecord[] = [];
  let missingColorCount = 0;
  const seenIds = new Set<number>();

  for (const row of records) {
    const magnitude = finiteNumber(row.mag);
    const raHours = finiteNumber(row.ra);
    const decDeg = finiteNumber(row.dec);
    const id = integerNumber(row.id);
    if (id === 0 || magnitude === null || magnitude > 6.5 || raHours === null || decDeg === null) continue;
    if (seenIds.has(id)) throw new Error(`HYG catalogue contains duplicate internal star ID ${id}.`);
    seenIds.add(id);

    const rawColorIndex = finiteNumber(row.ci);
    if (rawColorIndex === null) missingColorCount += 1;
    const constellation = row.con.trim();
    if (!constellation) throw new Error(`HYG star ${id} has no IAU constellation code.`);

    const star: StarRecord = {
      id,
      hip: integerNumber(row.hip) || 0,
      hr: integerNumber(row.hr) || null,
      raHours,
      decDeg,
      pmRaCosDecMasPerYear: finiteNumber(row.pmra) ?? 0,
      pmDecMasPerYear: finiteNumber(row.pmdec) ?? 0,
      magnitude,
      colorIndex: rawColorIndex ?? 0.6,
      constellation,
    };
    const proper = row.proper.trim();
    // HYG v4.1 identifies its eleven generated double-star suffix names as unofficial; keep only the IAU names.
    if (proper && !proper.endsWith(' B')) star.iauProperName = proper;
    const bayer = bayerDesignation(row.bayer, row.con, genitives);
    if (bayer) star.bayerDesignation = bayer;
    const flam = row.flam.trim();
    if (flam) star.flamDesignation = `${flam} ${constellation}`;
    stars.push(star);
  }
  return { stars, missingColorCount };
}

export function bayerDesignation(code: string, constellation: string, genitives: Map<string, string> = new Map()): string | undefined {
  const match = /^(Alp|Bet|Gam|Del|Eps|Zet|Eta|The|Iot|Kap|Lam|Mu|Nu|Xi|Omi|Pi|Rho|Sig|Tau|Ups|Phi|Chi|Psi|Ome)(\d*)$/.exec(code.trim());
  const greek = match?.[1] ? GREEK_NAMES[match[1]] : undefined;
  const genitive = genitives.get(constellation) ?? KNOWN_GENITIVES.get(constellation);
  return greek && genitive ? `${greek}${match?.[2] ?? ''} ${genitive}` : undefined;
}

export function buildStarBinary(stars: StarRecord[]): Uint8Array {
  const bytesPerRecord = 32;
  const bytes = new Uint8Array(stars.length * bytesPerRecord);
  const view = new DataView(bytes.buffer);
  stars.forEach((star, recordIndex) => {
    const offset = recordIndex * bytesPerRecord;
    view.setUint32(offset, star.id, true);
    view.setUint32(offset + 4, star.hip, true);
    view.setFloat32(offset + 8, star.raHours, true);
    view.setFloat32(offset + 12, star.decDeg, true);
    view.setFloat32(offset + 16, star.pmRaCosDecMasPerYear, true);
    view.setFloat32(offset + 20, star.pmDecMasPerYear, true);
    view.setFloat32(offset + 24, star.magnitude, true);
    view.setFloat32(offset + 28, star.colorIndex, true);
  });
  return bytes;
}

export function buildConstellationData(features: D3Feature[], stars: StarRecord[]) {
  const starById = new Map(stars.map((star) => [star.id, star]));
  const points = stars.map((star) => ({ star, vector: unitPoint(star.raHours * 15, star.decDeg) }));
  const byAbbreviation = new Map<string, {
    name: string;
    genitive: string;
    lineChains: number[][];
    lineSegments: [number, number][];
    starIds: Set<number>;
  }>();

  for (const feature of features) {
    if (!feature.id || !feature.properties.name || !feature.properties.gen || feature.geometry.type !== 'MultiLineString') {
      throw new Error('d3-celestial constellation feature is missing its ID, name, genitive, or line geometry.');
    }
    let constellation = byAbbreviation.get(feature.id);
    if (!constellation) {
      constellation = {
        name: feature.properties.en ?? feature.properties.name,
        genitive: feature.properties.gen,
        lineChains: [],
        lineSegments: [],
        starIds: new Set<number>(),
      };
      byAbbreviation.set(feature.id, constellation);
    }

    for (const sourceLine of feature.geometry.coordinates) {
      const ids: number[] = [];
      for (const coordinates of sourceLine) {
        const [raDeg, decDeg] = coordinates;
        if (raDeg === undefined || decDeg === undefined || !Number.isFinite(raDeg) || !Number.isFinite(decDeg)) {
          throw new Error(`Constellation ${feature.id} contains an invalid coordinate.`);
        }
        const match = nearestStar(raDeg, decDeg, points);
        if (!match || match.separationDeg > 0.02) {
          throw new Error(`Constellation ${feature.id} star at RA ${raDeg}°, Dec ${decDeg}° has no catalogue match within 0.02°.`);
        }
        if (!starById.has(match.star.id)) {
          throw new Error(`Constellation ${feature.id} references missing catalogue star ID ${match.star.id}.`);
        }
        if (ids.at(-1) !== match.star.id) ids.push(match.star.id);
        constellation.starIds.add(match.star.id);
      }
      if (ids.length < 2) throw new Error(`Constellation ${feature.id} has a figure chain shorter than two stars.`);
      constellation.lineChains.push(ids);
      for (let index = 1; index < ids.length; index += 1) {
        const previous = ids[index - 1];
        const current = ids[index];
        if (previous === undefined || current === undefined) throw new Error(`Constellation ${feature.id} has a malformed line edge.`);
        constellation.lineSegments.push([previous, current]);
      }
    }
  }

  if (byAbbreviation.size !== 88) {
    throw new Error(`Expected all 88 IAU constellations; found ${byAbbreviation.size}.`);
  }

  const magnitudeById = new Map(stars.map((star) => [star.id, star.magnitude]));
  return [...byAbbreviation.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([abbreviation, data]) => {
    const rankedIds = [...data.starIds].sort((a, b) => (magnitudeById.get(a) ?? Infinity) - (magnitudeById.get(b) ?? Infinity));
    const mainStarIds = rankedIds.slice(0, 5);
    const brightest = mainStarIds[0] === undefined ? undefined : starById.get(mainStarIds[0]);
    if (!brightest) throw new Error(`Constellation ${abbreviation} is missing its brightest figure star.`);
    const label = brightest.iauProperName ?? brightest.bayerDesignation ?? `HR ${brightest.hr ?? 'catalogue star'}`;
    const starCount = data.starIds.size;
    return {
      abbreviation,
      name: data.name,
      genitive: data.genitive,
      description: `${data.name} is a constellation in the IAU's set of 88. Its figure links ${starCount} catalogue stars, with ${label} as the brightest outline star (visual magnitude ${brightest.magnitude.toFixed(2)}).`,
      historyNote: 'The IAU approved the modern list of 88 constellations in 1922 and the standardized boundaries in 1928.',
      mainStarIds,
      lineChains: data.lineChains,
      lineSegments: data.lineSegments,
    };
  });
}

export function validateStarData(stars: StarRecord[], constellations: ReturnType<typeof buildConstellationData>): void {
  if (stars.length < 8000 || stars.length > 10000) {
    throw new Error(`Expected 8,000–10,000 stars at magnitude 6.5 or brighter; found ${stars.length}.`);
  }
  const brightest = [...stars].sort((a, b) => a.magnitude - b.magnitude)[0];
  if (!brightest || brightest.iauProperName !== 'Sirius' || Math.abs(brightest.magnitude + 1.46) > 0.05) {
    throw new Error('Sirius must be the brightest catalogue star with visual magnitude near -1.46.');
  }
  const polaris = stars.find((star) => star.iauProperName === 'Polaris');
  if (!polaris || Math.abs(90 - polaris.decDeg) >= 1) throw new Error('Polaris must be within one degree of the north celestial pole.');

  const beltNames = ['Alnitak', 'Alnilam', 'Mintaka'];
  const belt = beltNames.map((name) => stars.find((star) => star.iauProperName === name));
  if (belt.some((star) => !star)) throw new Error('Orion belt check failed: Alnitak, Alnilam, and Mintaka must all exist.');
  const beltStars = belt as StarRecord[];
  for (let left = 0; left < beltStars.length; left += 1) {
    for (let right = left + 1; right < beltStars.length; right += 1) {
      const a = beltStars[left];
      const b = beltStars[right];
      if (!a || !b || angularSeparationDeg(a.raHours * 15, a.decDeg, b.raHours * 15, b.decDeg) >= 3) {
        throw new Error('Orion belt stars must lie within three degrees of each other.');
      }
    }
  }

  const ids = new Set(stars.map((star) => star.id));
  for (const constellation of constellations) {
    for (const [fromId, toId] of constellation.lineSegments) {
      if (!ids.has(fromId) || !ids.has(toId)) {
        throw new Error(`Constellation ${constellation.abbreviation} references missing star ID ${!ids.has(fromId) ? fromId : toId}.`);
      }
    }
  }
}

async function fetchSource(url: string, destination: string, expectedHash: string): Promise<string> {
  let bytes: Uint8Array;
  try {
    bytes = await readFile(destination);
  } catch (error) {
    if (!isNodeError(error, 'ENOENT')) throw error;
    const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
    if (!response.ok) throw new Error(`Unable to download source (${response.status}): ${url}`);
    bytes = new Uint8Array(await response.arrayBuffer());
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
  }
  const actualHash = createHash('sha256').update(bytes).digest('hex');
  if (actualHash !== expectedHash) {
    throw new Error(`Source checksum mismatch for ${destination}: expected ${expectedHash}, found ${actualHash}. Remove the cached file and retry.`);
  }
  return new TextDecoder().decode(bytes);
}

function finiteNumber(value: string): number | null {
  if (!value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function integerNumber(value: string): number {
  if (!value.trim()) return 0;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : 0;
}

const KNOWN_GENITIVES = new Map([
    ['CMa', 'Canis Majoris'], ['CMi', 'Canis Minoris'], ['CVn', 'Canum Venaticorum'], ['UMa', 'Ursae Majoris'],
    ['UMi', 'Ursae Minoris'], ['LMi', 'Leonis Minoris'], ['CrB', 'Coronae Borealis'], ['CrA', 'Coronae Australis'],
    ['PsA', 'Piscis Austrini'], ['TrA', 'Trianguli Australis'], ['Sgr', 'Sagittarii'], ['Aqr', 'Aquarii'], ['Ori', 'Orionis'],
  ]);

function unitPoint(raDeg: number, decDeg: number): UnitPoint {
  const ra = ((raDeg % 360) + 360) % 360 * Math.PI / 180;
  const dec = decDeg * Math.PI / 180;
  return { x: Math.cos(dec) * Math.cos(ra), y: Math.cos(dec) * Math.sin(ra), z: Math.sin(dec) };
}

function nearestStar(raDeg: number, decDeg: number, points: Array<{ star: StarRecord; vector: UnitPoint }>): { star: StarRecord; separationDeg: number } | null {
  const target = unitPoint(raDeg, decDeg);
  let nearest: StarRecord | null = null;
  let greatestDot = -1;
  for (const point of points) {
    const dot = target.x * point.vector.x + target.y * point.vector.y + target.z * point.vector.z;
    if (dot > greatestDot) {
      greatestDot = dot;
      nearest = point.star;
    }
  }
  if (!nearest) return null;
  return { star: nearest, separationDeg: Math.acos(Math.max(-1, Math.min(1, greatestDot))) * 180 / Math.PI };
}

function angularSeparationDeg(ra1Deg: number, dec1Deg: number, ra2Deg: number, dec2Deg: number): number {
  const left = unitPoint(ra1Deg, dec1Deg);
  const right = unitPoint(ra2Deg, dec2Deg);
  const dot = left.x * right.x + left.y * right.y + left.z * right.z;
  return Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI;
}

function isNodeError(error: unknown, code: string): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
}

async function runBuild(): Promise<void> {
  const root = resolve('.');
  const sourceRoot = resolve('work/source');
  const hygUrl = `https://raw.githubusercontent.com/astronexus/HYG-Database/${HYG_COMMIT}/hyg/CURRENT/hygdata_v41.csv`;
  const linesUrl = `https://raw.githubusercontent.com/ofrohn/d3-celestial/${D3_COMMIT}/data/constellations.lines.json`;
  const namesUrl = `https://raw.githubusercontent.com/ofrohn/d3-celestial/${D3_COMMIT}/data/constellations.json`;
  const hyg = await fetchSource(hygUrl, resolve(sourceRoot, 'hygdata_v41.csv'), HYG_SHA256);
  const lineJson = await fetchSource(linesUrl, resolve(sourceRoot, 'constellations.lines.json'), D3_LINES_SHA256);
  const namesJson = await fetchSource(namesUrl, resolve(sourceRoot, 'constellations.json'), D3_NAMES_SHA256);

  const namesData = JSON.parse(namesJson) as { features: D3Feature[] };
  const lineData = JSON.parse(lineJson) as { features: D3Feature[] };
  const nameByAbbreviation = new Map(namesData.features.map((feature) => [feature.id, feature.properties]));
  const features = lineData.features.map((feature) => {
    const name = nameByAbbreviation.get(feature.id);
    if (!name) throw new Error(`Constellation ${feature.id} has line data but no name entry.`);
    return { ...feature, properties: { ...feature.properties, ...name } };
  });

  const genitives = new Map(namesData.features.map((feature) => [feature.id, feature.properties.gen]));
  const hygRecords = hygRecordsFromCsv(hyg);
  const { stars, missingColorCount } = buildStarCatalog(hygRecords, genitives);
  if (missingColorCount > 0) console.warn(`HYG stars without B-V colour index: ${missingColorCount}; defaulted to 0.6.`);
  const expectedNamedVisibleStars = new Set(hygRecords
    .filter((row) => integerNumber(row.id) !== 0 && row.proper.trim() && !row.proper.trim().endsWith(' B')
      && (finiteNumber(row.mag) ?? Infinity) <= 6.5 && finiteNumber(row.ra) !== null && finiteNumber(row.dec) !== null)
    .map((row) => row.proper.trim()));
  const generatedProperNames = new Set(stars.flatMap((star) => star.iauProperName ? [star.iauProperName] : []));
  const missingNames = [...expectedNamedVisibleStars].filter((name) => !generatedProperNames.has(name));
  if (missingNames.length > 0) throw new Error(`Named stars missing from generated catalogue: ${missingNames.join(', ')}.`);
  const constellations = buildConstellationData(features, stars);
  validateStarData(stars, constellations);
  const binary = buildStarBinary(stars);
  if (binary.byteLength >= 300 * 1024) throw new Error(`Star table is ${binary.byteLength} bytes; must be below 300 KiB.`);

  const metadata = stars.map((star) => [
    star.id,
    star.constellation,
    star.iauProperName ?? null,
    star.bayerDesignation ?? null,
    star.flamDesignation ?? null,
    star.hr,
  ]);
  const dataDirectory = resolve(root, 'public/data');
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(resolve(dataDirectory, 'stars.bin'), binary);
  await writeFile(resolve(dataDirectory, 'stars-meta.json'), `${JSON.stringify({
    schemaVersion: 1,
    retrievalDate: '2026-12-14',
    source: { name: 'HYG Database v4.1', author: 'David Nash / Astronexus', commit: HYG_COMMIT, url: hygUrl, license: 'CC BY-SA 4.0', sha256: HYG_SHA256 },
    modifications: ['Removed the Sun', 'Filtered to visual magnitude <= 6.5', 'Defaulted missing B-V color index to 0.6', 'Excluded HYG-identified unofficial double-star names ending in B'],
    missingColorIndexCount: missingColorCount,
    fields: ['id:uint32', 'hip:uint32', 'raHours:float32', 'decDeg:float32', 'pmRaCosDecMasPerYear:float32', 'pmDecMasPerYear:float32', 'magnitude:float32', 'colorIndex:float32'],
    metadataFields: ['id', 'constellation', 'iauProperName', 'bayerDesignation', 'flamDesignation', 'hr'],
    entries: metadata,
  })}\n`);
  await writeFile(resolve(dataDirectory, 'constellations.json'), `${JSON.stringify({
    schemaVersion: 1,
    retrievalDate: '2026-12-14',
    sources: {
      lines: { url: linesUrl, commit: D3_COMMIT, license: 'BSD-3-Clause', sha256: D3_LINES_SHA256 },
      names: { url: namesUrl, commit: D3_COMMIT, license: 'BSD-3-Clause', sha256: D3_NAMES_SHA256 },
      history: 'https://www.iau.org/IAU/Astronomy-FAQs/Constellations.aspx',
    },
    conversion: 'D3-celestial J2000 line points matched to nearest HYG star within 0.02 degree; output line segments contain HYG internal star IDs.',
    constellations,
  })}\n`);

  console.log(`Star count: ${stars.length} (expected 8,000–10,000).`);
  console.log(`Sirius: ${stars.find((star) => star.iauProperName === 'Sirius')?.magnitude.toFixed(2)} visual magnitude; brightest star check passed.`);
  console.log(`Polaris: ${stars.find((star) => star.iauProperName === 'Polaris')?.decDeg.toFixed(3)}° declination; pole-distance check passed.`);
  console.log('Orion belt: Alnitak, Alnilam, Mintaka present and within 3°; check passed.');
  console.log(`Constellations: ${constellations.length}/88; every line references an included star.`);
  console.log(`Star table: ${binary.byteLength} / ${300 * 1024} bytes.`);
  console.log(`Named stars: ${generatedProperNames.size}; missing from generated catalogue: ${missingNames.length}.`);
}

const invokedFile = argv[1] ? pathToFileURL(resolve(argv[1])).href : '';
if (invokedFile && import.meta.url === invokedFile) {
  runBuild().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
