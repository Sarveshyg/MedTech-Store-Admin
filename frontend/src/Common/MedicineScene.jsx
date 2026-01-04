import React, { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";

/* =========================
   REALISTIC HALF–HALF CAPSULE
========================= */
function Capsule() {
  const group = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (!group.current) return;

    // Slow rotation
    group.current.rotation.y += 0.003;

    // Hover movement (ONLY motion)
    // group.current.rotation.x = hovered ? 0.18 : 0;
    // group.current.position.y = hovered ? 0.08 : 0;
  });

  // Capsule dimensions
  const radius = 0.30;       // slimmer width
  const halfHeight = 0.55;   // half length
  const overlap = 0.015;     // tiny overlap to avoid gaps

  return (
    <group
      ref={group}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* TOP ROUND (GREEN) */}
      <mesh position={[0, halfHeight / 2 + overlap, 0]}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshPhysicalMaterial
          color="#2dd4bf"
          roughness={0.32}
          metalness={0}
          clearcoat={0.45}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* TOP BODY (GREEN) */}
      <mesh position={[0, 0.10, 0]}>
        <cylinderGeometry args={[radius, radius, 0.36, 250]} />
        <meshPhysicalMaterial
          color="#2dd4bf"
          roughness={0.32}
          metalness={0}
          clearcoat={0.45}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* BOTTOM BODY (WHITE) */}
      <mesh position={[0, -overlap / 2, 0]}>
        <cylinderGeometry args={[radius, radius, halfHeight, 64]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          roughness={0.4}
          metalness={0}
          clearcoat={0.3}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* BOTTOM ROUND (WHITE) */}
      <mesh position={[0, -halfHeight / 2 - overlap, 0]}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          roughness={0.4}
          metalness={0}
          clearcoat={0.3}
          clearcoatRoughness={0.25}
        />
      </mesh>
    </group>
  );
}

/* =========================
   VERIFICATION RINGS
========================= */
function Rings() {
  const ring1 = useRef();
  const ring2 = useRef();

  useFrame(() => {
    ring1.current.rotation.y += 0.004;
    ring2.current.rotation.x += 0.003;
  });

  return (
    <>
      <mesh ref={ring1}>
        <torusGeometry args={[1.25, 0.012, 16, 100]} />
        <meshStandardMaterial
          color="#5eead4"
          transparent
          opacity={0.45}
        />
      </mesh>

      <mesh ref={ring2} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.5, 0.01, 16, 100]} />
        <meshStandardMaterial
          color="#99f6e4"
          transparent
          opacity={0.32}
        />
      </mesh>
    </>
  );
}

/* =========================
   MAIN SCENE
========================= */
export default function MedicineScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      style={{ background: "transparent" }}
    >
      {/* Studio lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 6]} intensity={1.2} />
      <directionalLight position={[-4, -6, -6]} intensity={0.5} />

      {/* Capsule */}
      <Capsule />

      {/* Rings */}
      <Rings />

      {/* Floating dots */}
      <Sparkles
        count={60}
        scale={[4, 4, 4]}
        size={2}
        speed={0.25}
        color="#5eead4"
      />

      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  );
}
