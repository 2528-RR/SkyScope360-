export interface Direction3 {
  x: number;
  y: number;
  z: number;
}

export interface ConstellationPickRecord {
  abbreviation: string;
  name: string;
  description: string;
  historyNote: string;
  mainStarIds: number[];
  lineSegments: [number, number][];
}

export function pickNearestStarIndex(
  positions: Float32Array,
  opacities: Float32Array,
  direction: Direction3,
  toleranceDeg: number,
): number | null {
  const target = normalize(direction);
  const minDot = Math.cos(toleranceDeg * Math.PI / 180);
  let bestIndex: number | null = null;
  let bestDot = minDot;
  for (let index = 0; index < opacities.length; index += 1) {
    if ((opacities[index] ?? 0) <= 0.05) continue;
    const offset = index * 3;
    const dot = target.x * (positions[offset] ?? 0)
      + target.y * (positions[offset + 1] ?? 0)
      + target.z * (positions[offset + 2] ?? 0);
    if (dot > bestDot) {
      bestDot = dot;
      bestIndex = index;
    }
  }
  return bestIndex;
}

export function pickNearestConstellation(
  direction: Direction3,
  constellations: readonly ConstellationPickRecord[],
  visibleStarDirections: ReadonlyMap<number, Direction3>,
  toleranceDeg: number,
): ConstellationPickRecord | null {
  let selected: ConstellationPickRecord | null = null;
  let bestAngle = toleranceDeg;
  for (const constellation of constellations) {
    for (const [firstId, secondId] of constellation.lineSegments) {
      const first = visibleStarDirections.get(firstId);
      const second = visibleStarDirections.get(secondId);
      if (!first || !second) continue;
      const angle = angleToArc(direction, first, second);
      if (angle < bestAngle) {
        bestAngle = angle;
        selected = constellation;
      }
    }
  }
  return selected;
}

export function directionToHorizontal(direction: Direction3): { altitudeDeg: number; azimuthDeg: number } {
  const normalized = normalize(direction);
  const altitudeDeg = Math.asin(Math.max(-1, Math.min(1, normalized.y))) * 180 / Math.PI;
  const azimuthDeg = ((Math.atan2(normalized.x, -normalized.z) * 180 / Math.PI) % 360 + 360) % 360;
  return { altitudeDeg, azimuthDeg };
}

function angleToArc(direction: Direction3, first: Direction3, second: Direction3): number {
  const p = normalize(direction);
  const a = normalize(first);
  const b = normalize(second);
  const normalRaw = cross(a, b);
  const normalLength = Math.hypot(normalRaw.x, normalRaw.y, normalRaw.z);
  if (normalLength < 1e-10) return Math.min(angleBetween(p, a), angleBetween(p, b));
  const normal = { x: normalRaw.x / normalLength, y: normalRaw.y / normalLength, z: normalRaw.z / normalLength };
  const planeDot = p.x * normal.x + p.y * normal.y + p.z * normal.z;
  const projected = normalize({ x: p.x - planeDot * normal.x, y: p.y - planeDot * normal.y, z: p.z - planeDot * normal.z });
  const arcLength = angleBetween(a, b);
  let best = Math.min(angleBetween(p, a), angleBetween(p, b));
  for (const candidate of [projected, { x: -projected.x, y: -projected.y, z: -projected.z }]) {
    if (angleBetween(a, candidate) + angleBetween(candidate, b) <= arcLength + 1e-7) {
      best = Math.min(best, angleBetween(p, candidate));
    }
  }
  return best * 180 / Math.PI;
}

function angleBetween(a: Direction3, b: Direction3): number {
  const first = normalize(a);
  const second = normalize(b);
  const dot = Math.max(-1, Math.min(1, first.x * second.x + first.y * second.y + first.z * second.z));
  return Math.acos(dot);
}

function cross(a: Direction3, b: Direction3): Direction3 {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}

function normalize(value: Direction3): Direction3 {
  const length = Math.hypot(value.x, value.y, value.z);
  if (length === 0) return { x: 0, y: 0, z: -1 };
  return { x: value.x / length, y: value.y / length, z: value.z / length };
}
