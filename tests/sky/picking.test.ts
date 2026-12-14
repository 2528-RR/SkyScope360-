import { describe, expect, it } from 'vitest';
import { pickNearestStarIndex, pickNearestConstellation } from '../../src/sky/picking';

describe('sky object picking', () => {
  it('picks the nearest visible point inside the angular hit radius', () => {
    const positions = new Float32Array([1, 0, 0, 0, 1, 0, -1, 0, 0]);
    const opacities = new Float32Array([1, 1, 0]);
    expect(pickNearestStarIndex(positions, opacities, { x: 0.999, y: 0.04, z: 0 }, 5)).toBe(0);
    expect(pickNearestStarIndex(positions, opacities, { x: 0.999, y: 0.04, z: 0 }, 1)).toBeNull();
  });

  it('selects the closest constellation line segment and ignores segments below the horizon', () => {
    const lines = [
      { abbreviation: 'Ori', name: 'Orion', description: 'Hunter', historyNote: 'History', mainStarIds: [1, 2], lineSegments: [[1, 2]] as [number, number][] },
      { abbreviation: 'Cru', name: 'Crux', description: 'Cross', historyNote: 'History', mainStarIds: [3, 4], lineSegments: [[3, 4]] as [number, number][] },
    ];
    const positions = new Map([[1, { x: 1, y: 0, z: 0 }], [2, { x: 0, y: 1, z: 0 }]]);
    expect(pickNearestConstellation({ x: 0.707, y: 0.707, z: 0 }, lines, positions, 1)?.name).toBe('Orion');
    expect(pickNearestConstellation({ x: 0, y: 0, z: 1 }, lines, positions, 1)).toBeNull();
  });
});
