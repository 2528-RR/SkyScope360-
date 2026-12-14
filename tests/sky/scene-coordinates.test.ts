import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { horizontalToVector } from '../../src/astro/coords';

function projectedScreenX(azimuthDeg: number, facingAzimuthDeg: number): number {
  const camera = new PerspectiveCamera(70, 1, 0.1, 100);
  const radians = Math.PI / 180;
  const yaw = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), facingAzimuthDeg * radians);
  const pitch = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0);
  camera.quaternion.copy(yaw).multiply(pitch);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);

  const direction = horizontalToVector({ altitudeDeg: 0, azimuthDeg });
  return new Vector3(direction.x, direction.y, direction.z).project(camera).x;
}

describe('Three.js sky camera coordinate conventions', () => {
  it('projects north to center, east to the left when facing south, and east to the right when facing north', () => {
    expect(projectedScreenX(0, 0)).toBeCloseTo(0, 12);
    expect(projectedScreenX(180, 180)).toBeCloseTo(0, 12);
    expect(projectedScreenX(150, 180)).toBeLessThan(0);
    expect(projectedScreenX(90, 0)).toBeGreaterThan(0);
  });
});
