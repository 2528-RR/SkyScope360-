import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getMoonPosition } from '../../src/astro/moon';
import { getPlanetPosition } from '../../src/astro/solarSystem';
import { getStarPositions } from '../../src/astro/stars';
import { horizontalToVector } from '../../src/astro/coords';
import { parseStarCatalogue, type StarMetadata } from '../../src/sky/starData';
import { localDateTimeToUtc } from '../../src/ui/timeZone';
import { CITY_PRESETS } from '../../src/ui/locationPresets';

interface ConstellationRecord {
  abbreviation: string;
  name: string;
  lineSegments: [number, number][];
}

const binary = readFileSync('public/data/stars.bin');
const binaryBuffer = binary.buffer.slice(binary.byteOffset, binary.byteOffset + binary.byteLength);
const metadata = JSON.parse(readFileSync('public/data/stars-meta.json', 'utf8')) as StarMetadata;
const stars = parseStarCatalogue(binaryBuffer, metadata);
const constellations = (JSON.parse(readFileSync('public/data/constellations.json', 'utf8')) as { constellations: ConstellationRecord[] }).constellations;

function screenPoint(position: { altitudeDeg: number; azimuthDeg: number }): { x: number; y: number } {
  const direction = horizontalToVector(position);
  const forward = direction.y * 0.5 + direction.z * Math.sqrt(3) / 2;
  const right = -direction.x;
  const up = direction.y * Math.sqrt(3) / 2 - direction.z * 0.5;
  const tangent = Math.tan(70 * Math.PI / 360);
  return { x: right / (forward * tangent * (1365 / 768)), y: up / (forward * tangent) };
}

describe('five-city 2026-12-14 21:00 local validation summary', () => {
  it('computes the visible stars, constellations, Moon and planets for every comparison render', () => {
    const results = CITY_PRESETS.map((city) => {
      const date = localDateTimeToUtc('2026-12-14T21:00', city.timeZone);
      const positions = getStarPositions(stars, date, city.observer);
      const byId = new Map(positions.map((position, index) => [Number(position.id), { position, star: stars[index]! }]));
      const visible = new Set([...byId].filter(([, entry]) => entry.position.visible).map(([id]) => id));
      const tenBrightest = [...byId.values()].filter(({ position }) => position.visible)
        .sort((first, second) => (first.star.magnitude ?? 99) - (second.star.magnitude ?? 99)).slice(0, 10)
        .map(({ star }) => star.properName ?? star.name ?? star.bayerDesignation ?? star.flamsteedDesignation ?? `HR ${star.hrNumber ?? star.id}`);
      const visibleFigures = constellations.filter((figure) => {
        const visibleSegments = figure.lineSegments.filter(([first, second]) => visible.has(first) && visible.has(second)).length;
        return visibleSegments > 0 && visibleSegments / figure.lineSegments.length >= 0.5;
      }).map(({ name }) => name);
      const moon = getMoonPosition(date, city.observer);
      const planets = (['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const).map((name) => ({ name, position: getPlanetPosition(name, date, city.observer) })).filter((planet) => planet.position.geometricAltitudeDeg >= 0).map(({ name }) => name);
      const orientation = (abbr: 'Ori' | 'Cru', from: string, to: string): string => {
        const figure = constellations.find((candidate) => candidate.abbreviation === abbr);
        const firstStar = stars.find((star) => star.properName === from);
        const secondStar = stars.find((star) => star.properName === to);
        if (!figure || !firstStar || !secondStar) return 'catalogue anchors unavailable';
        const first = byId.get(Number(firstStar.id))?.position;
        const second = byId.get(Number(secondStar.id))?.position;
        if (!first?.visible || !second?.visible) return 'not fully above horizon';
        const firstScreen = screenPoint({ altitudeDeg: first.apparentAltitudeDeg, azimuthDeg: first.azimuthDeg });
        const secondScreen = screenPoint({ altitudeDeg: second.apparentAltitudeDeg, azimuthDeg: second.azimuthDeg });
        const dx = secondScreen.x - firstScreen.x;
        const dy = secondScreen.y - firstScreen.y;
        return `${from} to ${to}: ${dx < 0 ? 'screen-left' : 'screen-right'}, ${dy > 0 ? 'higher' : 'lower'} (Δx ${dx.toFixed(2)}, Δy ${dy.toFixed(2)} NDC)`;
      };
      return {
        city: city.name,
        utc: date.toISOString(),
        visibleConstellationsAtLeastHalfFigure: visibleFigures,
        brightestTenAboveHorizon: tenBrightest,
        orionOrientation: orientation('Ori', 'Betelgeuse', 'Rigel'),
        southernCrossOrientation: orientation('Cru', 'Gacrux', 'Acrux'),
        moon: { phase: moon.phaseName, illuminatedPercent: Number(moon.illuminationPercent.toFixed(1)), altitudeDeg: Number(moon.geometricAltitudeDeg.toFixed(1)) },
        planetsAboveHorizon: planets,
      };
    });
    console.log('PHASE9_CITY_TABLE', JSON.stringify(results));
    expect(results).toHaveLength(5);
    for (const result of results) {
      expect(result.brightestTenAboveHorizon).toHaveLength(10);
      expect(Number.isFinite(result.moon.illuminatedPercent)).toBe(true);
    }
  });
});
