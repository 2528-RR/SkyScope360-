import { useEffect, useRef, useState } from 'react';
import {
  Raycaster,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  WebGLRenderer,
  type Texture,
} from 'three';
import { getPlanetPosition, getSunPosition, type PlanetName, type SolarSystemBody } from '../astro/solarSystem';
import { getMoonPosition } from '../astro/moon';
import type { ObserverLocation } from '../astro/coords';
import { strings } from '../ui/strings';
import {
  createConstellationPositionMap,
  createSkyScene,
  setCompassVisible,
  setConstellationLines,
  setConstellationNames,
  setGridVisible,
  setMilkyWayTexture,
  updateSkyScene,
  type SkyScene,
} from './SkyScene';
import { loadStarCatalogue, type SkyStar, type StarRenderBuffers } from './starData';
import { SKY_CONFIG } from './skyConfig';
import { loadMoonTexture } from './SkyBodies';
import { directionToHorizontal, pickNearestConstellation, pickNearestStarIndex, type ConstellationPickRecord } from './picking';

interface ConstellationFile {
  constellations: ConstellationPickRecord[];
}

export type SkySelection =
  | { kind: 'star'; star: SkyStar; altitudeDeg: number; azimuthDeg: number }
  | { kind: 'constellation'; constellation: ConstellationPickRecord; altitudeDeg: number; azimuthDeg: number }
  | { kind: 'body'; name: SolarSystemBody; altitudeDeg: number; azimuthDeg: number };

interface SkyViewportProps {
  location: ObserverLocation | null;
  date: Date;
  facingAzimuthDeg: number;
  showConstellationLines: boolean;
  showCompass: boolean;
  showGrid: boolean;
  onFacingChange?: (azimuthDeg: number) => void;
  onObjectSelected?: (selection: SkySelection | null) => void;
}

export function SkyViewport({
  location,
  date,
  facingAzimuthDeg,
  showConstellationLines,
  showCompass,
  showGrid,
  onFacingChange,
  onObjectSelected,
}: SkyViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SkyScene | null>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const starsRef = useRef<SkyStar[] | null>(null);
  const latestBuffersRef = useRef<StarRenderBuffers | null>(null);
  const lineSegmentsRef = useRef<[number, number][] | null>(null);
  const constellationsRef = useRef<ConstellationPickRecord[] | null>(null);
  const latestPropsRef = useRef({ location, date, onObjectSelected });
  latestPropsRef.current = { location, date, onObjectSelected };
  const mapTextureRef = useRef<Texture | null>(null);
  const textureRequestedRef = useRef(false);
  const [starCount, setStarCount] = useState(0);
  const [visibleCount, setVisibleCount] = useState(0);
  const [loadingError, setLoadingError] = useState('');
  const [graphicsUnavailable, setGraphicsUnavailable] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setGraphicsUnavailable(true);
      return;
    }
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SKY_CONFIG.skyDprMaximum));
    rendererRef.current = renderer;
    const sky = createSkyScene();
    sceneRef.current = sky;
    let yaw = facingAzimuthDeg;
    let pitch = 30;
    const initialYaw = facingAzimuthDeg;
    let fieldOfView: number = SKY_CONFIG.cameraFieldOfView;
    let animationFrame = 0;
    let velocityYaw = 0;
    let velocityPitch = 0;
    let lastPointer = { x: 0, y: 0 };
    let dragging = false;
    let wasDragged = false;
    const activePointers = new Map<number, { x: number; y: number }>();
    let pinchDistance = 0;
    let disposed = false;

    const setOrientation = () => {
      sky.camera.rotation.order = 'YXZ';
      sky.camera.rotation.y = yaw * Math.PI / 180;
      sky.camera.rotation.x = pitch * Math.PI / 180;
      sky.camera.rotation.z = 0;
      sky.camera.updateMatrixWorld();
    };

    const render = () => {
      if (disposed) return;
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      renderer.setSize(width, height, false);
      sky.camera.aspect = width / height;
      sky.camera.fov = fieldOfView;
      sky.camera.updateProjectionMatrix();
      sky.starMaterial.uniforms.uPixelRatio!.value = renderer.getPixelRatio();
      sky.starMaterial.uniforms.uFovScale!.value = 70 / fieldOfView;
      renderer.render(sky.scene, sky.camera);
    };

    const animateInertia = () => {
      if (disposed) return;
      yaw += velocityYaw;
      pitch = clamp(pitch + velocityPitch, -15, 90);
      velocityYaw *= 0.86;
      velocityPitch *= 0.86;
      setOrientation();
      render();
      if (Math.abs(velocityYaw) > 0.015 || Math.abs(velocityPitch) > 0.015) {
        animationFrame = requestAnimationFrame(animateInertia);
      } else {
        velocityYaw = 0;
        velocityPitch = 0;
      }
    };

    const resizeObserver = new ResizeObserver(render);
    resizeObserver.observe(canvas);
    setOrientation();
    render();

    const onPointerDown = (event: PointerEvent) => {
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.setPointerCapture(event.pointerId);
      if (activePointers.size === 1) {
        dragging = true;
        wasDragged = false;
        lastPointer = { x: event.clientX, y: event.clientY };
        cancelAnimationFrame(animationFrame);
      } else if (activePointers.size === 2) {
        const points = [...activePointers.values()];
        pinchDistance = Math.hypot((points[0]?.x ?? 0) - (points[1]?.x ?? 0), (points[0]?.y ?? 0) - (points[1]?.y ?? 0));
        dragging = false;
      }
      event.preventDefault();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!activePointers.has(event.pointerId)) return;
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (activePointers.size >= 2) {
        const points = [...activePointers.values()];
        const distance = Math.hypot((points[0]?.x ?? 0) - (points[1]?.x ?? 0), (points[0]?.y ?? 0) - (points[1]?.y ?? 0));
        if (pinchDistance > 0) fieldOfView = clamp(fieldOfView * pinchDistance / Math.max(distance, 1), SKY_CONFIG.cameraMinFieldOfView, SKY_CONFIG.cameraMaxFieldOfView);
        pinchDistance = distance;
        render();
        return;
      }
      if (!dragging) return;
      const deltaX = event.clientX - lastPointer.x;
      const deltaY = event.clientY - lastPointer.y;
      if (Math.abs(deltaX) + Math.abs(deltaY) > 3) wasDragged = true;
      yaw = wrapDegrees(yaw - deltaX * 0.18);
      pitch = clamp(pitch + deltaY * 0.16, -15, 90);
      velocityYaw = -deltaX * 0.18 * 0.13;
      velocityPitch = deltaY * 0.16 * 0.13;
      lastPointer = { x: event.clientX, y: event.clientY };
      setOrientation();
      onFacingChange?.(yaw);
      render();
    };
    const onPointerUp = (event: PointerEvent) => {
      activePointers.delete(event.pointerId);
      if (activePointers.size === 0 && dragging) {
        dragging = false;
        animationFrame = requestAnimationFrame(animateInertia);
      }
      if (activePointers.size < 2) pinchDistance = 0;
    };
    const onWheel = (event: WheelEvent) => {
      fieldOfView = clamp(fieldOfView + event.deltaY * 0.035, SKY_CONFIG.cameraMinFieldOfView, SKY_CONFIG.cameraMaxFieldOfView);
      render();
      event.preventDefault();
    };
    const onDoubleClick = () => {
      yaw = initialYaw;
      pitch = 30;
      fieldOfView = SKY_CONFIG.cameraFieldOfView;
      setOrientation();
      render();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const delta = event.shiftKey ? 10 : 3;
      if (event.key === 'ArrowLeft') yaw -= delta;
      else if (event.key === 'ArrowRight') yaw += delta;
      else if (event.key === 'ArrowUp') pitch = clamp(pitch + delta, -15, 90);
      else if (event.key === 'ArrowDown') pitch = clamp(pitch - delta, -15, 90);
      else return;
      event.preventDefault();
      yaw = wrapDegrees(yaw);
      setOrientation();
      onFacingChange?.(yaw);
      render();
    };
    const onClick = (event: MouseEvent) => {
      if (wasDragged) {
        wasDragged = false;
        return;
      }
      const current = latestPropsRef.current;
      const stars = starsRef.current;
      const buffers = latestBuffersRef.current;
      if (!current.location || !stars || !buffers) return;
      const bounds = canvas.getBoundingClientRect();
      const pointer = new Vector2(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      const raycaster = new Raycaster();
      raycaster.setFromCamera(pointer, sky.camera);
      const bodyMeshes = [sky.bodies.sun, sky.bodies.moon, ...sky.bodies.planets.values()].filter((object) => object.visible);
      const bodyHit = raycaster.intersectObjects(bodyMeshes, false)[0]?.object;
      if (bodyHit) {
        const name = bodyHit.name as SolarSystemBody;
        const position = name === 'Moon'
          ? getMoonPosition(current.date, current.location)
          : name === 'Sun'
            ? getSunPosition(current.date, current.location)
            : getPlanetPosition(name as PlanetName, current.date, current.location);
        current.onObjectSelected?.({ kind: 'body', name, altitudeDeg: position.apparentAltitudeDeg, azimuthDeg: position.azimuthDeg });
        return;
      }
      const angularToleranceDeg = Math.atan(9 / Math.max(1, bounds.height) * 2 * Math.tan(sky.camera.fov * Math.PI / 360)) * 180 / Math.PI;
      const starIndex = pickNearestStarIndex(buffers.positions, buffers.opacities, raycaster.ray.direction, angularToleranceDeg);
      const star = starIndex === null ? null : stars[starIndex] ?? null;
      if (star && starIndex !== null) {
        const horizontal = directionToHorizontal({
          x: buffers.positions[starIndex * 3] ?? 0,
          y: buffers.positions[starIndex * 3 + 1] ?? 0,
          z: buffers.positions[starIndex * 3 + 2] ?? 0,
        });
        current.onObjectSelected?.({ kind: 'star', star, ...horizontal });
        return;
      }
      const constellations = constellationsRef.current;
      if (!constellations) return;
      const positions = createConstellationPositionMap(stars, buffers);
      const constellation = pickNearestConstellation(raycaster.ray.direction, constellations, positions, 2.5);
      if (!constellation) {
        current.onObjectSelected?.(null);
        return;
      }
      const mean = constellation.mainStarIds.reduce((sum, id) => {
        const position = positions.get(id);
        return position ? { x: sum.x + position.x, y: sum.y + position.y, z: sum.z + position.z } : sum;
      }, { x: 0, y: 0, z: 0 });
      current.onObjectSelected?.({ kind: 'constellation', constellation, ...directionToHorizontal(mean) });
    };

    canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('dblclick', onDoubleClick);
    canvas.addEventListener('keydown', onKeyDown);
    canvas.addEventListener('click', onClick);

    void loadStarCatalogue().then(async (stars) => {
      if (disposed) return;
      starsRef.current = stars;
      setStarCount(stars.length);
      renderCurrentFrame();
      try {
        const response = await fetch('/data/constellations.json', { cache: 'force-cache' });
        if (response.ok) {
          const file = await response.json() as ConstellationFile;
          constellationsRef.current = file.constellations;
          lineSegmentsRef.current = file.constellations.flatMap((constellation) => constellation.lineSegments);
        }
      } catch {
        lineSegmentsRef.current = null;
      }
      renderCurrentFrame();
      if (!textureRequestedRef.current) {
        textureRequestedRef.current = true;
        void loadMoonTexture(sky.bodies).then(() => {
          if (!disposed) render();
        });
        try {
          const texture = await new TextureLoader().loadAsync('/textures/milkyway-4k.webp');
          if (disposed) {
            texture.dispose();
            return;
          }
          mapTextureRef.current = texture;
          setMilkyWayTexture(sky, texture);
          render();
        } catch {
          setLoadingError(strings.sky.textureError);
        }
      }
    }).catch((error: unknown) => {
      if (!disposed) setLoadingError(error instanceof Error ? error.message : strings.sky.catalogueError);
    });

    function renderCurrentFrame(): void {
      const stars = starsRef.current;
      if (!stars || !location) {
        render();
        return;
      }
      const sun = getSunPosition(date, location);
      const buffers = updateSkyScene(sky, stars, date, location, sun.geometricAltitudeDeg, sun.azimuthDeg);
      latestBuffersRef.current = buffers;
      setVisibleCount(buffers.visibleCount);
      if (lineSegmentsRef.current) {
        const positions = createConstellationPositionMap(stars, buffers);
        setConstellationLines(sky, lineSegmentsRef.current, positions, showConstellationLines);
        if (constellationsRef.current) setConstellationNames(sky, constellationsRef.current, positions, showConstellationLines);
      }
      render();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('dblclick', onDoubleClick);
      canvas.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('click', onClick);
      sky.scene.traverse((object) => {
        const mesh = object as { geometry?: { dispose?: () => void }; material?: unknown };
        mesh.geometry?.dispose?.();
        if (Array.isArray(mesh.material)) mesh.material.forEach((material) => (material as { dispose?: () => void }).dispose?.());
        else (mesh.material as { dispose?: () => void } | undefined)?.dispose?.();
      });
      mapTextureRef.current?.dispose();
      renderer.dispose();
      sceneRef.current = null;
      rendererRef.current = null;
      starsRef.current = null;
      latestBuffersRef.current = null;
      lineSegmentsRef.current = null;
      constellationsRef.current = null;
      mapTextureRef.current = null;
      textureRequestedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const sky = sceneRef.current;
    const renderer = rendererRef.current;
    if (!sky || !renderer) return;
    setCompassVisible(sky, showCompass);
    setGridVisible(sky, showGrid);
    const stars = starsRef.current;
    if (!location || !stars) {
      renderer.render(sky.scene, sky.camera);
      return;
    }
    const sun = getSunPosition(date, location);
    const buffers = updateSkyScene(sky, stars, date, location, sun.geometricAltitudeDeg, sun.azimuthDeg);
    latestBuffersRef.current = buffers;
    setVisibleCount(buffers.visibleCount);
    if (lineSegmentsRef.current) {
      const positions = createConstellationPositionMap(stars, buffers);
      setConstellationLines(sky, lineSegmentsRef.current, positions, showConstellationLines);
      if (constellationsRef.current) setConstellationNames(sky, constellationsRef.current, positions, showConstellationLines);
    } else {
      sky.constellationLines.visible = false;
    }
    renderer.render(sky.scene, sky.camera);
  }, [location, date, facingAzimuthDeg, showConstellationLines, showCompass, showGrid]);

  return (
    <div className="sky-viewport">
      <canvas
        ref={canvasRef}
        className="sky-canvas"
        aria-label={strings.sky.canvasLabel}
        tabIndex={0}
        data-testid="sky-canvas"
      />
      {graphicsUnavailable && <p className="graphics-message" role="status">{strings.graphicsUnavailable}</p>}
      {loadingError && <p className="sky-error" role="status">{loadingError}</p>}
      {starCount > 0 && <span className="sky-status" aria-live="polite">{strings.sky.starStatus(visibleCount, starCount)}</span>}
    </div>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function wrapDegrees(value: number): number {
  return ((value % 360) + 360) % 360;
}
