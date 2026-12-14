import { describe, expect, it } from 'vitest';
import { celestialWorldPosition, angularRadiusAtDistance } from '../../src/sky/celestialGeometry';

describe('celestial scene placement', () => {
  it('maps horizontal body directions to north, east, and up in Three coordinates', () => {
    expect(celestialWorldPosition({ altitudeDeg: 0, azimuthDeg: 0 }, 92)).toEqual({ x: 0, y: 0, z: -92 });
    expect(celestialWorldPosition({ altitudeDeg: 0, azimuthDeg: 90 }, 92)).toEqual({ x: 92, y: 0, z: 0 });
    expect(celestialWorldPosition({ altitudeDeg: 90, azimuthDeg: 20 }, 92)).toEqual({ x: 0, y: 92, z: 0 });
  });

  it('sizes the Moon from its apparent angular diameter', () => {
    const radius = angularRadiusAtDistance(0.5, 92);
    expect(radius).toBeCloseTo(92 * Math.tan(0.25 * Math.PI / 180), 12);
    expect(radius).toBeGreaterThan(0.39);
    expect(radius).toBeLessThan(0.41);
  });
});
