import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface DataSphereProps {
  className?: string;
}

export const DataSphere: React.FC<DataSphereProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Group for mouse parallax
    const sphereGroup = new THREE.Group();
    scene.add(sphereGroup);

    // 1. Core Glowing Sphere (Points Cloud)
    const sphereRadius = 6.0;
    const particleCount = 2200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color('#7C3AED'); // Electric Purple
    const color2 = new THREE.Color('#22D3EE'); // Cyan
    const color3 = new THREE.Color('#D946EF'); // Magenta

    for (let i = 0; i < particleCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / particleCount);
      const theta = Math.sqrt(particleCount * Math.PI) * phi;

      const r = sphereRadius + (Math.random() - 0.5) * 0.2;
      const x = r * Math.cos(theta) * Math.sin(phi);
      const y = r * Math.sin(theta) * Math.sin(phi);
      const z = r * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Color mix
      const mixRatio = Math.random();
      const mixedColor = mixRatio < 0.5 
        ? color1.clone().lerp(color2, mixRatio * 2) 
        : color2.clone().lerp(color3, (mixRatio - 0.5) * 2);

      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Circle texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.3, 'rgba(168,85,247,0.8)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 32, 32);
    }
    const particleTexture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const pointCloud = new THREE.Points(geometry, material);
    sphereGroup.add(pointCloud);

    // 2. Orbital Rings
    const createRing = (radius: number, color: string, rotX: number, rotY: number) => {
      const ringGeo = new THREE.RingGeometry(radius, radius + 0.05, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = rotX;
      ring.rotation.y = rotY;
      return ring;
    };

    const ring1 = createRing(7.2, '#7C3AED', Math.PI / 3, Math.PI / 6);
    const ring2 = createRing(8.4, '#22D3EE', -Math.PI / 4, Math.PI / 5);
    const ring3 = createRing(9.0, '#D946EF', Math.PI / 2.2, -Math.PI / 4);

    sphereGroup.add(ring1);
    sphereGroup.add(ring2);
    sphereGroup.add(ring3);

    // 3. Orbiting Nodes on Rings
    const nodeGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const nodeMatCyan = new THREE.MeshBasicMaterial({ color: '#22D3EE' });
    const nodeMatPurple = new THREE.MeshBasicMaterial({ color: '#A855F7' });
    const node1 = new THREE.Mesh(nodeGeo, nodeMatCyan);
    const node2 = new THREE.Mesh(nodeGeo, nodeMatPurple);
    sphereGroup.add(node1);
    sphereGroup.add(node2);

    // 4. Ambient & Directional Lights
    const ambientLight = new THREE.AmbientLight(0x7C3AED, 1.5);
    scene.add(ambientLight);

    const cyanLight = new THREE.PointLight(0x22D3EE, 3, 30);
    cyanLight.position.set(10, 8, 10);
    scene.add(cyanLight);

    const magentaLight = new THREE.PointLight(0xD946EF, 2.5, 30);
    magentaLight.position.set(-10, -8, -5);
    scene.add(magentaLight);

    // Mouse movement parallax
    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Resize handler
    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Sphere rotation
      pointCloud.rotation.y = elapsedTime * 0.12;
      pointCloud.rotation.x = Math.sin(elapsedTime * 0.08) * 0.15;

      // Ring rotations
      ring1.rotation.z = elapsedTime * 0.15;
      ring2.rotation.z = -elapsedTime * 0.12;
      ring3.rotation.z = elapsedTime * 0.18;

      // Orbiting nodes position update
      const r1Angle = elapsedTime * 0.5;
      node1.position.set(
        Math.cos(r1Angle) * 7.2,
        Math.sin(r1Angle) * 7.2 * 0.4,
        Math.sin(r1Angle) * 7.2 * 0.6
      );

      const r2Angle = -elapsedTime * 0.4;
      node2.position.set(
        Math.sin(r2Angle) * 8.4 * 0.8,
        Math.cos(r2Angle) * 8.4,
        Math.cos(r2Angle) * 8.4 * 0.4
      );

      // Mouse Parallax smooth lerp
      sphereGroup.rotation.y += (mouseX * 0.35 - sphereGroup.rotation.y) * 0.05;
      sphereGroup.rotation.x += (-mouseY * 0.35 - sphereGroup.rotation.x) * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className={`relative w-full h-full pointer-events-none overflow-hidden ${className}`}>
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};
