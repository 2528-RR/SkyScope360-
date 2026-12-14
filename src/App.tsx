import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { strings } from './ui/strings';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [graphicsUnavailable, setGraphicsUnavailable] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    } catch {
      setGraphicsUnavailable(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 10);
    camera.position.set(0, 0, 0);

    const render = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    render();
    window.addEventListener('resize', render);

    return () => {
      window.removeEventListener('resize', render);
      renderer.dispose();
    };
  }, []);

  return (
    <main className="sky-screen">
      <canvas ref={canvasRef} className="sky-canvas" aria-label="Black sky simulation canvas" />
      <header className="app-heading">
        <h1>{strings.appName}</h1>
        {graphicsUnavailable && (
          <p className="graphics-message" role="status">
            {strings.graphicsUnavailable}
          </p>
        )}
      </header>
    </main>
  );
}
