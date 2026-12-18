"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const COUNT = 46;

/** Small seeded random generator so the petals look the same on every load (and render stays pure). */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = seeded(20261218);
const between = (min, max) => min + (max - min) * rnd();
const SEEDS = Array.from({ length: COUNT }, () => ({
  x: between(-9, 9),
  y: between(-5, 6),
  z: between(-4, 2),
  speed: between(0.18, 0.45),
  sway: between(0.4, 1.2),
  spin: between(0.2, 0.9),
  scale: between(0.18, 0.42),
  phase: rnd() * Math.PI * 2,
}));
const COLOURS = ["#f3c6cc", "#e8aeb7", "#f6dcc8", "#d9a98a", "#fbe7e4"];

/** A soft petal outline (two bezier curves), slightly cupped when bent by the material's double side. */
function petalGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(0.42, -0.28, 0.36, 0.3, 0, 0.5);
  s.bezierCurveTo(-0.36, 0.3, -0.42, -0.28, 0, -0.5);
  const g = new THREE.ShapeGeometry(s, 12);
  // Cup the petal a little so light catches it.
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setZ(i, x * x * 0.55);
  }
  g.computeVertexNormals();
  return g;
}

function Petals() {
  const mesh = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => petalGeometry(), []);
  const seeds = SEEDS;
  const colours = useMemo(() => {
    const arr = new Float32Array(COUNT * 3);
    const c = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      c.set(COLOURS[i % COLOURS.length]);
      c.toArray(arr, i * 3);
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!mesh.current) return;
    seeds.forEach((p, i) => {
      const y = ((p.y - t * p.speed + 6) % 11) - 5; // fall and wrap
      dummy.position.set(p.x + Math.sin(t * 0.5 + p.phase) * p.sway, y, p.z);
      dummy.rotation.set(t * p.spin + p.phase, Math.sin(t * 0.7 + p.phase) * 0.9, t * p.spin * 0.6);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, COUNT]}>
      <instancedBufferAttribute attach="instanceColor" args={[colours, 3]} />
      <meshStandardMaterial side={THREE.DoubleSide} roughness={0.55} metalness={0.15} transparent opacity={0.85} />
    </instancedMesh>
  );
}

/**
 * Decorative floating petals over the hero (three.js via react-three-fiber). Purely visual:
 * hidden from assistive tech, no pointer events, low DPR and paused when the tab is hidden.
 */
export function Petals3D({ className }) {
  return (
    <div className={className} aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        frameloop="always"
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 6, 5]} intensity={1.6} color="#fff3ea" />
        <pointLight position={[-6, -2, 3]} intensity={18} color="#e8aeb7" />
        <Petals />
      </Canvas>
    </div>
  );
}
