import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  Scene,
  RepeatWrapping,
  SRGBColorSpace,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Texture,
  Vector3,
} from 'three';
import { AstroTime, Observer, RotateVector, Rotation_EQJ_HOR, Vector } from 'astronomy-engine';
import { horVectorToSceneVector, horizontalToVector, type ObserverLocation } from '../astro/coords';
import { toAstroTime } from '../astro/time';
import { createStarRenderBuffers, type SkyStar, type StarRenderBuffers } from './starData';
import { SKY_CONFIG } from './skyConfig';
import { createSkyBodies, updateSkyBodies, type SkyBodies } from './SkyBodies';

export interface SkyScene {
  scene: Scene;
  camera: PerspectiveCamera;
  stars: Points;
  constellationLines: LineSegments;
  milkyWay: Mesh;
  compass: Group;
  skyMaterial: ShaderMaterial;
  starMaterial: ShaderMaterial;
  milkyGeometry: BufferGeometry;
  equatorialDirections: Float32Array;
  bodies: SkyBodies;
  constellationNames: Group;
}

const skyVertexShader = `
varying vec3 vDirection;
void main() {
  vDirection = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const skyFragmentShader = `
uniform float uSunAltitude;
uniform vec3 uSunDirection;
varying vec3 vDirection;
void main() {
  vec3 direction = normalize(vDirection);
  float horizon = 1.0 - clamp(direction.y, 0.0, 1.0);
  vec3 nightZenith = vec3(0.0015, 0.0025, 0.0080);
  vec3 nightHorizon = vec3(0.0140, 0.0200, 0.0350);
  vec3 twilightZenith = vec3(0.035, 0.052, 0.105);
  vec3 twilightHorizon = vec3(0.22, 0.19, 0.25);
  vec3 dayZenith = vec3(0.22, 0.43, 0.72);
  vec3 dayHorizon = vec3(0.62, 0.73, 0.82);
  vec3 nightSky = mix(nightZenith, nightHorizon, pow(horizon, 1.6));
  vec3 twilightSky = mix(twilightZenith, twilightHorizon, pow(horizon, 1.2));
  vec3 daySky = mix(dayZenith, dayHorizon, pow(horizon, 0.65));
  float twilight = smoothstep(-20.0, -5.0, uSunAltitude);
  float daylight = smoothstep(-1.5, 7.0, uSunAltitude);
  vec3 sky = mix(nightSky, twilightSky, twilight);
  sky = mix(sky, daySky, daylight);
  float sunGlow = pow(max(dot(direction, normalize(uSunDirection)), 0.0), 20.0);
  float belowSunGlow = (1.0 - smoothstep(-8.0, 0.0, uSunAltitude)) * exp(-abs(direction.y) * 5.0);
  sky += vec3(0.24, 0.075, 0.025) * sunGlow * belowSunGlow;
  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const starVertexShader = `
attribute vec3 aColor;
attribute float aSize;
attribute float aOpacity;
uniform float uPixelRatio;
uniform float uFovScale;
varying vec3 vColor;
varying float vOpacity;
void main() {
  vColor = aColor;
  vOpacity = aOpacity;
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = min(12.0, max(1.0, aSize * uPixelRatio * uFovScale));
}`;

const starFragmentShader = `
varying vec3 vColor;
varying float vOpacity;
void main() {
  float radius = length(gl_PointCoord - vec2(0.5));
  float glow = 1.0 - smoothstep(0.12, 0.5, radius);
  float core = 1.0 - smoothstep(0.0, 0.16, radius);
  float alpha = vOpacity * glow;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(vColor * (0.72 + core * 0.45), alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createSkyScene(): SkyScene {
  const scene = new Scene();
  const camera = new PerspectiveCamera(SKY_CONFIG.cameraFieldOfView, 1, 0.1, 160);
  camera.up.set(0, 1, 0);

  const skyGeometry = new SphereGeometry(110, 48, 32);
  const skyMaterial = new ShaderMaterial({
    uniforms: {
      uSunAltitude: { value: -90 },
      uSunDirection: { value: new Vector3(0, 0, -1) },
    },
    vertexShader: skyVertexShader,
    fragmentShader: skyFragmentShader,
    side: BackSide,
    depthWrite: false,
    toneMapped: false,
  });
  const sky = new Mesh(skyGeometry, skyMaterial);
  sky.renderOrder = -3;
  scene.add(sky);

  const ground = new Mesh(
    new CircleGeometry(140, 96),
    new MeshBasicMaterial({ color: new Color(0x11120e), depthWrite: true, toneMapped: false }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.03;
  ground.renderOrder = -1;
  scene.add(ground);

  const starGeometry = new BufferGeometry();
  starGeometry.setAttribute('position', new Float32BufferAttribute([], 3));
  starGeometry.setAttribute('aColor', new Float32BufferAttribute([], 3));
  starGeometry.setAttribute('aSize', new Float32BufferAttribute([], 1));
  starGeometry.setAttribute('aOpacity', new Float32BufferAttribute([], 1));
  const starMaterial = new ShaderMaterial({
    uniforms: { uPixelRatio: { value: 1 }, uFovScale: { value: 1 } },
    vertexShader: starVertexShader,
    fragmentShader: starFragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const stars = new Points(starGeometry, starMaterial);
  stars.frustumCulled = false;
  stars.renderOrder = 1;
  scene.add(stars);

  const constellationLines = new LineSegments(
    new BufferGeometry(),
    new LineBasicMaterial({ color: 0x9cb8ff, transparent: true, opacity: 0.48, depthTest: false }),
  );
  constellationLines.frustumCulled = false;
  constellationLines.visible = false;
  constellationLines.renderOrder = 2;
  scene.add(constellationLines);

  const { milkyGeometry, equatorialDirections } = createEquatorialSphereGeometry(192, 96);
  const placeholder = new Texture();
  placeholder.needsUpdate = true;
  const milkyWay = new Mesh(milkyGeometry, new MeshBasicMaterial({
    map: placeholder,
    color: 0xffffff,
    transparent: true,
    opacity: 0.34,
    depthTest: false,
    depthWrite: false,
    side: BackSide,
    toneMapped: false,
  }));
  milkyWay.frustumCulled = false;
  milkyWay.renderOrder = 0;
  scene.add(milkyWay);

  const compass = createCompass();
  scene.add(compass);
  const constellationNames = new Group();
  constellationNames.name = 'constellation-names';
  scene.add(constellationNames);
  const bodies = createSkyBodies();
  scene.add(bodies.group);
  return { scene, camera, stars, constellationLines, milkyWay, compass, skyMaterial, starMaterial, milkyGeometry, equatorialDirections, bodies, constellationNames };
}

export function updateSkyScene(
  sky: SkyScene,
  stars: readonly SkyStar[],
  date: Date,
  observer: ObserverLocation,
  sunAltitudeDeg: number,
  sunAzimuthDeg: number,
  moonIllumination = 0,
  moonAltitudeDeg = -90,
): StarRenderBuffers {
  const buffers = createStarRenderBuffers(stars, date, observer, sunAltitudeDeg, moonIllumination, moonAltitudeDeg);
  updateSkyBodies(sky.bodies, date, observer);
  const geometry = sky.stars.geometry;
  geometry.setAttribute('position', new BufferAttribute(buffers.positions, 3));
  geometry.setAttribute('aColor', new BufferAttribute(buffers.colors, 3));
  geometry.setAttribute('aSize', new BufferAttribute(buffers.sizes, 1));
  geometry.setAttribute('aOpacity', new BufferAttribute(buffers.opacities, 1));
  geometry.computeBoundingSphere();

  const sun = horizontalToVector({ altitudeDeg: sunAltitudeDeg, azimuthDeg: sunAzimuthDeg });
  sky.skyMaterial.uniforms.uSunAltitude!.value = sunAltitudeDeg;
  (sky.skyMaterial.uniforms.uSunDirection!.value as Vector3).set(sun.x, sun.y, sun.z);
  const fov = sky.camera.fov;
  sky.starMaterial.uniforms.uFovScale!.value = 70 / fov;
  const matrix = Rotation_EQJ_HOR(toAstroTime(date), new Observer(observer.latitudeDeg, observer.longitudeDeg, observer.heightMeters));
  updateEquatorialSphere(sky.milkyGeometry, sky.equatorialDirections, matrix, toAstroTime(date));
  return buffers;
}

export function setMilkyWayTexture(sky: SkyScene, texture: Texture): void {
  const material = sky.milkyWay.material as MeshBasicMaterial;
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.needsUpdate = true;
  material.map?.dispose();
  material.map = texture;
  material.needsUpdate = true;
}

export function setCompassVisible(sky: SkyScene, visible: boolean): void {
  sky.compass.visible = visible;
}

export function setGridVisible(sky: SkyScene, visible: boolean): void {
  sky.scene.getObjectByName('altitude-grid')!.visible = visible;
}

export function setConstellationLines(sky: SkyScene, segments: readonly (readonly [number, number])[], starPositions: ReadonlyMap<number, Vector3>, visible: boolean): void {
  const vertices: number[] = [];
  for (const [from, to] of segments) {
    const first = starPositions.get(from);
    const second = starPositions.get(to);
    if (!first || !second) continue;
    vertices.push(first.x * SKY_CONFIG.sceneRadius, first.y * SKY_CONFIG.sceneRadius, first.z * SKY_CONFIG.sceneRadius);
    vertices.push(second.x * SKY_CONFIG.sceneRadius, second.y * SKY_CONFIG.sceneRadius, second.z * SKY_CONFIG.sceneRadius);
  }
  sky.constellationLines.geometry.dispose();
  sky.constellationLines.geometry = new BufferGeometry();
  sky.constellationLines.geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  sky.constellationLines.visible = visible && vertices.length > 0;
}

export function setConstellationNames(
  sky: SkyScene,
  constellations: readonly { abbreviation: string; name: string; mainStarIds: number[] }[],
  starPositions: ReadonlyMap<number, Vector3>,
  visible: boolean,
): void {
  const labels = new Map(sky.constellationNames.children.map((child) => [child.name, child as Sprite]));
  for (const constellation of constellations) {
    let label = labels.get(constellation.abbreviation);
    if (!label) {
      label = new Sprite(new SpriteMaterial({ map: textTexture(constellation.name), depthTest: false, transparent: true }));
      label.name = constellation.abbreviation;
      label.scale.set(13, 3.3, 1);
      sky.constellationNames.add(label);
    }
    let x = 0;
    let y = 0;
    let z = 0;
    let count = 0;
    for (const id of constellation.mainStarIds) {
      const position = starPositions.get(id);
      if (!position) continue;
      x += position.x;
      y += position.y;
      z += position.z;
      count += 1;
    }
    if (count === 0) {
      label.visible = false;
      continue;
    }
    const center = new Vector3(x / count, y / count, z / count).normalize();
    label.position.set(center.x * 96, center.y * 96, center.z * 96);
    label.visible = visible;
  }
}

export function createConstellationPositionMap(stars: readonly SkyStar[], buffers: StarRenderBuffers): Map<number, Vector3> {
  const mapped = new Map<number, Vector3>();
  for (let index = 0; index < stars.length; index += 1) {
    const star = stars[index];
    if (!star || buffers.aboveHorizon[index] !== 1) continue;
    mapped.set(Number(star.id), new Vector3(
      buffers.positions[index * 3] ?? 0,
      buffers.positions[index * 3 + 1] ?? 0,
      buffers.positions[index * 3 + 2] ?? 0,
    ));
  }
  return mapped;
}

function createEquatorialSphereGeometry(width: number, height: number): { milkyGeometry: BufferGeometry; equatorialDirections: Float32Array } {
  const directions = new Float32Array((width + 1) * (height + 1) * 3);
  const positions = new Float32Array(directions.length);
  const uv = new Float32Array((width + 1) * (height + 1) * 2);
  const indices: number[] = [];
  let vertex = 0;
  for (let row = 0; row <= height; row += 1) {
    const dec = 90 - row / height * 180;
    const decRad = dec * Math.PI / 180;
    for (let column = 0; column <= width; column += 1) {
      const raHours = column / width * 24;
      const ra = raHours * Math.PI / 12;
      const cosDec = Math.cos(decRad);
      directions[vertex * 3] = cosDec * Math.cos(ra);
      directions[vertex * 3 + 1] = cosDec * Math.sin(ra);
      directions[vertex * 3 + 2] = Math.sin(decRad);
      const u = 0.5 - raHours / 24;
      uv[vertex * 2] = u;
      uv[vertex * 2 + 1] = (dec + 90) / 180;
      vertex += 1;
    }
  }
  const stride = width + 1;
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const a = row * stride + column;
      const b = a + stride;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  return { milkyGeometry: geometry, equatorialDirections: directions };
}

function updateEquatorialSphere(geometry: BufferGeometry, equatorial: Float32Array, rotation: ReturnType<typeof Rotation_EQJ_HOR>, time: AstroTime): void {
  const positionAttribute = geometry.getAttribute('position') as BufferAttribute;
  const positions = positionAttribute.array as Float32Array;
  for (let index = 0; index < equatorial.length; index += 3) {
    const hor = RotateVector(rotation, new Vector(equatorial[index] ?? 0, equatorial[index + 1] ?? 0, equatorial[index + 2] ?? 0, time));
    const scene = horVectorToSceneVector({ x: hor.x, y: hor.y, z: hor.z });
    positions[index] = scene.x * 92;
    positions[index + 1] = scene.y * 92;
    positions[index + 2] = scene.z * 92;
  }
  positionAttribute.needsUpdate = true;
  geometry.computeVertexNormals();
}

function createCompass(): Group {
  const group = new Group();
  group.name = 'compass';
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  directions.forEach((label, index) => {
    const azimuth = index * 45;
    const marker = new Sprite(new SpriteMaterial({ map: textTexture(label), depthTest: false, transparent: true }));
    const direction = horizontalToVector({ altitudeDeg: 0.8, azimuthDeg: azimuth });
    marker.position.set(direction.x * 96, direction.y * 96, direction.z * 96);
    marker.scale.set(5, 2.5, 1);
    marker.name = `compass-${label}`;
    group.add(marker);
  });
  const tickVertices: number[] = [];
  for (let azimuth = 0; azimuth < 360; azimuth += 15) {
    const inner = horizontalToVector({ altitudeDeg: 0.2, azimuthDeg: azimuth });
    const outer = horizontalToVector({ altitudeDeg: azimuth % 45 === 0 ? 1.2 : 0.65, azimuthDeg: azimuth });
    tickVertices.push(inner.x * 96, inner.y * 96, inner.z * 96, outer.x * 96, outer.y * 96, outer.z * 96);
  }
  const ticksGeometry = new BufferGeometry();
  ticksGeometry.setAttribute('position', new Float32BufferAttribute(tickVertices, 3));
  group.add(new LineSegments(ticksGeometry, new LineBasicMaterial({ color: 0x6b7280, transparent: true, opacity: 0.65, depthTest: false })));

  const gridPositions: number[] = [];
  for (const altitude of [30, 60]) {
    for (let azimuth = 0; azimuth < 360; azimuth += 2) {
      const first = horizontalToVector({ altitudeDeg: altitude, azimuthDeg: azimuth });
      const second = horizontalToVector({ altitudeDeg: altitude, azimuthDeg: azimuth + 2 });
      gridPositions.push(first.x * 95, first.y * 95, first.z * 95, second.x * 95, second.y * 95, second.z * 95);
    }
  }
  const gridGeometry = new BufferGeometry();
  gridGeometry.setAttribute('position', new Float32BufferAttribute(gridPositions, 3));
  const grid = new LineSegments(gridGeometry, new LineBasicMaterial({ color: 0x7381a0, transparent: true, opacity: 0.22, depthTest: false }));
  grid.name = 'altitude-grid';
  grid.visible = false;
  group.add(grid);

  const zenith = new Mesh(new SphereGeometry(0.35, 8, 8), new MeshBasicMaterial({ color: 0x9ca3af, toneMapped: false }));
  zenith.position.set(0, 95, 0);
  group.add(zenith);
  return group;
}

function textTexture(text: string): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (!context) return new Texture();
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.font = 'bold 66px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#f4f4f5';
  context.shadowColor = '#000000';
  context.shadowBlur = 8;
  context.fillText(text, canvas.width / 2, canvas.height / 2);
  const texture = new Texture(canvas);
  texture.needsUpdate = true;
  return texture;
}
