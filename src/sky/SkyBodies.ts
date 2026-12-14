import {
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  SphereGeometry,
  TextureLoader,
  type Texture,
} from 'three';
import { getMoonPosition } from '../astro/moon';
import { getPlanetPosition, getSunPosition, type PlanetName } from '../astro/solarSystem';
import type { ObserverLocation } from '../astro/coords';
import { angularRadiusAtDistance, celestialWorldPosition } from './celestialGeometry';

const BODY_DISTANCE = 92;
const planetNames: PlanetName[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
const planetColors: Record<PlanetName, number> = {
  Mercury: 0xd8d1be,
  Venus: 0xffe7b2,
  Mars: 0xff8b68,
  Jupiter: 0xffd7a0,
  Saturn: 0xf0dfb0,
};

export interface SkyBodies {
  group: Group;
  sun: Mesh;
  moon: Mesh;
  moonMaterial: MeshPhongMaterial;
  moonTexture: Texture | null;
  sunLight: DirectionalLight;
  planets: Map<PlanetName, Mesh>;
}

export function createSkyBodies(): SkyBodies {
  const group = new Group();
  group.name = 'solar-system-bodies';
  const sun = new Mesh(
    new SphereGeometry(1, 24, 16),
    new MeshBasicMaterial({ color: 0xffd994, toneMapped: false }),
  );
  sun.name = 'Sun';
  sun.renderOrder = 3;
  const moonMaterial = new MeshPhongMaterial({ color: 0xffffff, shininess: 0, specular: 0x111111 });
  const moon = new Mesh(new SphereGeometry(1, 48, 32), moonMaterial);
  moon.name = 'Moon';
  moon.renderOrder = 4;
  const sunLight = new DirectionalLight(0xffffff, 2.4);
  sunLight.name = 'sunlight-on-moon';
  const planets = new Map<PlanetName, Mesh>();
  for (const name of planetNames) {
    const planet = new Mesh(
      new SphereGeometry(1, 16, 12),
      new MeshBasicMaterial({ color: planetColors[name], toneMapped: false }),
    );
    planet.name = name;
    planet.renderOrder = 5;
    planets.set(name, planet);
    group.add(planet);
  }
  group.add(sun, moon, sunLight);
  group.add(sunLight.target);
  return { group, sun, moon, moonMaterial, moonTexture: null, sunLight, planets };
}

export async function loadMoonTexture(bodies: SkyBodies): Promise<void> {
  try {
    const texture = await new TextureLoader().loadAsync('/textures/moon-color-2k.webp');
    bodies.moonTexture?.dispose();
    bodies.moonTexture = texture;
    bodies.moonMaterial.map = texture;
    bodies.moonMaterial.needsUpdate = true;
  } catch {
    // The Moon remains shaded and correctly positioned without its colour texture.
  }
}

export function updateSkyBodies(bodies: SkyBodies, date: Date, location: ObserverLocation): void {
  const sun = getSunPosition(date, location);
  const moon = getMoonPosition(date, location);
  const sunPosition = celestialWorldPosition(sun, BODY_DISTANCE);
  const moonPosition = celestialWorldPosition(moon, BODY_DISTANCE);
  const sunVisible = sun.apparentAltitudeDeg > 0;
  const moonVisible = moon.apparentAltitudeDeg > 0;
  bodies.sun.position.set(sunPosition.x, sunPosition.y, sunPosition.z);
  bodies.sun.visible = sunVisible;
  const sunRadius = angularRadiusAtDistance(0.53, BODY_DISTANCE);
  bodies.sun.scale.setScalar(sunRadius);
  bodies.moon.position.set(moonPosition.x, moonPosition.y, moonPosition.z);
  bodies.moon.visible = moonVisible;
  const moonRadius = angularRadiusAtDistance(moon.apparentDiameterDeg, BODY_DISTANCE);
  bodies.moon.scale.setScalar(moonRadius);
  bodies.moon.lookAt(0, 0, 0);
  bodies.sunLight.position.set(sunPosition.x, sunPosition.y, sunPosition.z);
  bodies.sunLight.target.position.set(moonPosition.x, moonPosition.y, moonPosition.z);
  // The Sun can illuminate the Moon while below the observer's horizon.
  bodies.sunLight.visible = moonVisible;
  for (const [name, planet] of bodies.planets) {
    const position = getPlanetPosition(name, date, location);
    const world = celestialWorldPosition(position, BODY_DISTANCE);
    planet.position.set(world.x, world.y, world.z);
    planet.visible = position.apparentAltitudeDeg > 0;
    const magnitude = position.magnitude ?? 2;
    const radius = Math.max(0.16, 0.36 - (magnitude + 2) * 0.045);
    planet.scale.setScalar(radius);
  }
}
