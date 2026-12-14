import { horizontalToVector, type HorizontalPosition } from '../astro/coords';

export function celestialWorldPosition(position: HorizontalPosition, distance: number): { x: number; y: number; z: number } {
  const direction = horizontalToVector(position);
  return { x: direction.x * distance, y: direction.y * distance, z: direction.z * distance };
}

export function angularRadiusAtDistance(diameterDeg: number, distance: number): number {
  return distance * Math.tan(diameterDeg * Math.PI / 360);
}
