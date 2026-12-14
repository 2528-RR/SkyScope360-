import { getStarPositions, type StarRecord } from '../astro/stars';
import { horizontalToVector, type ObserverLocation } from '../astro/coords';
import { blackbodyStarColor, getLimitingMagnitude, getMagnitudeAfterExtinction, starPointSize } from './skyMath';

export interface StarMetadataEntry {
  0: number;
  1: string;
  2: string | null;
  3: string | null;
  4: string | null;
  5: number | null;
}

export interface SkyStar extends StarRecord {
  id: string;
  hipNumber: number;
  magnitude: number;
  colorIndexBV: number;
  constellationCode: string;
  properName?: string;
  bayerDesignation?: string;
  flamsteedDesignation?: string;
  hrNumber?: number;
}

export interface StarMetadata {
  entries: StarMetadataEntry[];
}

export interface StarRenderBuffers {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  opacities: Float32Array;
  aboveHorizon: Uint8Array;
  visibleCount: number;
}

const STAR_RECORD_BYTES = 32;

export function parseStarCatalogue(buffer: ArrayBuffer, metadata: StarMetadata): SkyStar[] {
  if (buffer.byteLength % STAR_RECORD_BYTES !== 0) {
    throw new RangeError('Star table size is not a multiple of 32 bytes.');
  }
  const count = buffer.byteLength / STAR_RECORD_BYTES;
  if (metadata.entries.length !== count) {
    throw new RangeError(`Star metadata has ${metadata.entries.length} rows for ${count} binary records.`);
  }
  const view = new DataView(buffer);
  const stars: SkyStar[] = [];
  for (let index = 0; index < count; index += 1) {
    const offset = index * STAR_RECORD_BYTES;
    const id = view.getUint32(offset, true);
    const hipNumber = view.getUint32(offset + 4, true);
    const row = metadata.entries[index];
    if (!row || row[0] !== id || typeof row[1] !== 'string') {
      throw new Error(`Star metadata ID mismatch at record ${index} (ID ${id}).`);
    }
    const raHours = view.getFloat32(offset + 8, true);
    const decDeg = view.getFloat32(offset + 12, true);
    const pmRaCosDecMasPerYear = view.getFloat32(offset + 16, true);
    const pmDecMasPerYear = view.getFloat32(offset + 20, true);
    const magnitude = view.getFloat32(offset + 24, true);
    const colorIndexBV = view.getFloat32(offset + 28, true);
    if (![raHours, decDeg, pmRaCosDecMasPerYear, pmDecMasPerYear, magnitude, colorIndexBV].every(Number.isFinite)) {
      throw new RangeError(`Star ${id} has a non-finite numeric field.`);
    }
    stars.push({
      id: String(id), hipNumber, raHours, decDeg,
      pmRaCosDecMasPerYear, pmDecMasPerYear, magnitude, colorIndexBV,
      constellationCode: row[1],
      ...(row[2] === null ? {} : { name: row[2], properName: row[2] }),
      ...(row[3] === null ? {} : { bayerDesignation: row[3] }),
      ...(row[4] === null ? {} : { flamsteedDesignation: row[4] }),
      ...(row[5] === null ? {} : { hrNumber: row[5] }),
    });
  }
  return stars;
}

export async function loadStarCatalogue(): Promise<SkyStar[]> {
  const [binaryResponse, metadataResponse] = await Promise.all([
    fetch('/data/stars.bin', { cache: 'force-cache' }),
    fetch('/data/stars-meta.json', { cache: 'force-cache' }),
  ]);
  if (!binaryResponse.ok || !metadataResponse.ok) {
    throw new Error(`Star catalogue fetch failed (binary ${binaryResponse.status}, metadata ${metadataResponse.status}).`);
  }
  const [binary, metadata] = await Promise.all([
    binaryResponse.arrayBuffer(),
    metadataResponse.json() as Promise<StarMetadata>,
  ]);
  return parseStarCatalogue(binary, metadata);
}

export function createStarRenderBuffers(
  stars: readonly SkyStar[],
  date: Date,
  observer: ObserverLocation,
  sunAltitudeDeg: number,
  moonIllumination = 0,
  moonAltitudeDeg = -90,
): StarRenderBuffers {
  const positions = new Float32Array(stars.length * 3);
  const colors = new Float32Array(stars.length * 3);
  const sizes = new Float32Array(stars.length);
  const opacities = new Float32Array(stars.length);
  const aboveHorizon = new Uint8Array(stars.length);
  const limitingMagnitude = getLimitingMagnitude(sunAltitudeDeg, moonIllumination, moonAltitudeDeg);
  const horizontal = getStarPositions(stars, date, observer);
  let visibleCount = 0;
  for (let index = 0; index < stars.length; index += 1) {
    const star = stars[index];
    const position = horizontal[index];
    if (!star || !position) continue;
    const direction = horizontalToVector({ altitudeDeg: position.apparentAltitudeDeg, azimuthDeg: position.azimuthDeg });
    const offset = index * 3;
    positions[offset] = direction.x;
    positions[offset + 1] = direction.y;
    positions[offset + 2] = direction.z;
    const [red, green, blue] = blackbodyStarColor(star.colorIndexBV ?? 0.6);
    colors[offset] = red;
    colors[offset + 1] = green;
    colors[offset + 2] = blue;
    sizes[index] = starPointSize(star.magnitude ?? 6.5);
    const extinctedMagnitude = getMagnitudeAfterExtinction(star.magnitude ?? 6.5, position.apparentAltitudeDeg);
    const opacity = position.visible ? smoothFade(extinctedMagnitude, limitingMagnitude) : 0;
    opacities[index] = opacity;
    aboveHorizon[index] = position.visible ? 1 : 0;
    if (opacity > 0.05) visibleCount += 1;
  }
  return { positions, colors, sizes, opacities, aboveHorizon, visibleCount };
}

function smoothFade(magnitude: number, limit: number): number {
  const start = limit - 0.7;
  const end = limit + 0.15;
  const amount = Math.max(0, Math.min(1, (magnitude - start) / (end - start)));
  const smooth = amount * amount * (3 - 2 * amount);
  return 1 - smooth;
}
