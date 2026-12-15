import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Destination } from '../types';
import { Box, Sun, Moon, RotateCcw, Info, Compass, ZoomIn, ZoomOut } from 'lucide-react';

interface ThreeDViewProps {
  destinations: Destination[];
  onSelectDestination: (dest: Destination) => void;
}

export const ThreeDView: React.FC<ThreeDViewProps> = ({ destinations, onSelectDestination }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNightMode, setIsNightMode] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsAngleRef = useRef({ theta: 0, phi: Math.PI / 4, radius: 60 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isNightMode ? 0x090d16 : 0x1e293b);
    scene.fog = new THREE.FogExp2(isNightMode ? 0x090d16 : 0x1e293b, 0.012);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    cameraRef.current = camera;
    
    const updateCameraPos = () => {
      const { theta, phi, radius } = controlsAngleRef.current;
      camera.position.x = radius * Math.sin(phi) * Math.sin(theta);
      camera.position.y = radius * Math.cos(phi);
      camera.position.z = radius * Math.sin(phi) * Math.cos(theta);
      camera.lookAt(0, 5, 0);
    };
    updateCameraPos();

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(
      isNightMode ? 0x1e3a8a : 0xffedd5,
      isNightMode ? 0.5 : 0.9
    );
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(
      isNightMode ? 0x93c5fd : 0xfffbeb,
      isNightMode ? 0.7 : 1.6
    );
    dirLight.position.set(40, 60, 40);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Ground Courtyard Plane
    const groundGeo = new THREE.PlaneGeometry(140, 140);
    const groundMat = new THREE.MeshStandardMaterial({
      color: isNightMode ? 0x111827 : 0xe2e8f0,
      roughness: 0.8,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Marble Walkways
    const pathMat = new THREE.MeshStandardMaterial({
      color: isNightMode ? 0x1f2937 : 0xf8fafc,
      roughness: 0.4,
    });
    const pathGeo = new THREE.BoxGeometry(120, 0.1, 8);
    const path1 = new THREE.Mesh(pathGeo, pathMat);
    path1.position.y = 0.05;
    scene.add(path1);
    const path2 = path1.clone();
    path2.rotation.y = Math.PI / 2;
    scene.add(path2);

    // Realistic Architectural Placeholder for Main Mandir (Shikharbaddha Mandir)
    const mandirGroup = new THREE.Group();

    // Terraced Steps
    const stepsMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.6 });
    for (let i = 0; i < 3; i++) {
      const stepGeo = new THREE.BoxGeometry(20 - i * 2, 0.8, 20 - i * 2);
      const step = new THREE.Mesh(stepGeo, stepsMat);
      step.position.y = i * 0.8 + 0.4;
      step.castShadow = true;
      step.receiveShadow = true;
      mandirGroup.add(step);
    }

    // Main Sanctum Hall Base
    const sanctumGeo = new THREE.BoxGeometry(14, 8, 14);
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
    const sanctum = new THREE.Mesh(sanctumGeo, marbleMat);
    sanctum.position.y = 4.8;
    sanctum.castShadow = true;
    sanctum.receiveShadow = true;
    mandirGroup.add(sanctum);

    // Grand Shikhar (Spire) & Golden Domes
    const shikharaGeo = new THREE.ConeGeometry(5, 12, 8);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 });
    const shikhara = new THREE.Mesh(shikharaGeo, goldMat);
    shikhara.position.y = 14.8;
    shikhara.castShadow = true;
    mandirGroup.add(shikhara);

    // Corner Shrines (4 smaller Shikharas)
    const smallShikharaGeo = new THREE.ConeGeometry(2, 6, 8);
    const corners = [
      [-5, 9.8, -5],
      [5, 9.8, -5],
      [-5, 9.8, 5],
      [5, 9.8, 5],
    ];
    corners.forEach(([x, y, z]) => {
      const sc = new THREE.Mesh(smallShikharaGeo, goldMat);
      sc.position.set(x, y, z);
      sc.castShadow = true;
      mandirGroup.add(sc);
    });

    scene.add(mandirGroup);

    // Surrounding Campus Structures (clearly labelled placeholders)
    const structureMat = new THREE.MeshStandardMaterial({ color: isNightMode ? 0x374151 : 0xe2e8f0, roughness: 0.5 });
    
    const buildings = [
      { x: -30, z: -25, w: 16, h: 8, d: 12, name: 'Yagnapurush Smruti Mandir' },
      { x: 30, z: -25, w: 16, h: 8, d: 12, name: 'Pramukh Swami Smruti Mandir' },
      { x: -30, z: 25, w: 20, h: 10, d: 14, name: 'Yagnapurush Sabha Mandap' },
      { x: 30, z: 25, w: 16, h: 7, d: 12, name: 'Premvati Food Court' },
    ];

    buildings.forEach((b) => {
      const bGeo = new THREE.BoxGeometry(b.w, b.h, b.d);
      const bMesh = new THREE.Mesh(bGeo, structureMat);
      bMesh.position.set(b.x, b.h / 2, b.z);
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      scene.add(bMesh);
    });

    // Orbit Mouse Controls interaction
    let isDragging = false;
    let prevMousePos = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMousePos = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMousePos.x;
      const dy = e.clientY - prevMousePos.y;

      controlsAngleRef.current.theta -= dx * 0.008;
      controlsAngleRef.current.phi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, controlsAngleRef.current.phi - dy * 0.008));
      
      updateCameraPos();
      prevMousePos = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => { isDragging = false; };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      controlsAngleRef.current.radius = Math.max(25, Math.min(120, controlsAngleRef.current.radius + e.deltaY * 0.05));
      updateCameraPos();
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    domElem.addEventListener('wheel', onWheel, { passive: false });

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      domElem.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      domElem.removeEventListener('wheel', onWheel);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isNightMode]);

  const handleResetCamera = () => {
    controlsAngleRef.current = { theta: 0, phi: Math.PI / 4, radius: 60 };
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 42, 60);
      cameraRef.current.lookAt(0, 5, 0);
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-80px)] bg-stone-950 flex flex-col">
      
      {/* Disclaimer Banner */}
      <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2 text-center text-xs text-amber-300 font-medium z-10 flex items-center justify-center space-x-2">
        <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
        <span>Placeholder architectural 3D model for visualization only — not an accurate real-world 3D photogrammetry mesh.</span>
      </div>

      {/* Top Controls Overlay */}
      <div className="absolute top-16 left-4 z-20 flex items-center space-x-3 bg-stone-900/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-stone-700 shadow-xl">
        <Box className="w-5 h-5 text-amber-400" />
        <div>
          <h2 className="text-sm font-bold text-amber-100">BAPS Sarangpur 3D Campus Viewer</h2>
          <p className="text-[10px] text-stone-400">Click & drag to rotate • Scroll to zoom</p>
        </div>
      </div>

      <div className="absolute top-16 right-4 z-20 flex items-center space-x-2 bg-stone-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-stone-700 shadow-xl">
        <button
          onClick={() => setIsNightMode(!isNightMode)}
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            isNightMode ? 'bg-indigo-600 text-white' : 'bg-amber-500 text-white'
          }`}
        >
          {isNightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          <span>{isNightMode ? 'Night Illumination' : 'Day Sunlight'}</span>
        </button>

        <button
          onClick={handleResetCamera}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-800 text-stone-200 hover:bg-stone-700 transition-all border border-stone-700"
          title="Reset Camera Position"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </div>

      {/* Three.js Canvas Container */}
      <div ref={containerRef} className="flex-1 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Bottom Quick Destinations Bar */}
      <div className="absolute bottom-6 left-6 right-6 z-20 bg-stone-900/90 backdrop-blur-xl border border-stone-800 rounded-3xl p-4 shadow-2xl flex items-center space-x-4 overflow-x-auto">
        {destinations.slice(0, 6).map((dest) => (
          <div
            key={dest.id}
            onClick={() => onSelectDestination(dest)}
            className="flex items-center space-x-3 bg-stone-800/80 hover:bg-stone-800 border border-stone-700 px-4 py-2.5 rounded-2xl cursor-pointer flex-shrink-0 transition-all hover:border-amber-500/50"
          >
            <img src={dest.image} alt={dest.name} className="w-10 h-10 rounded-xl object-cover" />
            <div>
              <h4 className="text-xs font-bold text-amber-100">{dest.name}</h4>
              <span className="text-[10px] text-amber-400">{dest.estimatedTimeFromGate}</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
