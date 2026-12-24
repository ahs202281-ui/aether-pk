"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float d = length(p - uMouse * 0.15);
    float wave = sin(d * 10.0 - uTime * 1.4) * 0.5 + 0.5;
    vec3 colA = vec3(0.02, 0.02, 0.04);
    vec3 colB = vec3(0.23, 0.51, 0.96);
    vec3 colC = vec3(0.54, 0.36, 0.96);
    vec3 color = mix(colA, colB, smoothstep(0.65, 0.05, d) * 0.38);
    color = mix(color, colC, wave * 0.14);
    gl_FragColor = vec4(color, 1.0);
  }
`;

function ShaderBackdrop() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame(({ clock, pointer }) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    matRef.current.uniforms.uMouse.value.lerp(pointer, 0.06);
  });

  return (
    <mesh position={[0, 0, -4]}>
      <planeGeometry args={[18, 12]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function FloatingArtifact() {
  return (
    <Float speed={2} rotationIntensity={0.8} floatIntensity={1.2}>
      <mesh>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshPhysicalMaterial
          color="#3b82f6"
          metalness={0.85}
          roughness={0.15}
          transmission={0.35}
          thickness={1.2}
          clearcoat={1}
        />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setSupported(false);
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setSupported(false);
    } catch {
      setSupported(false);
    }
  }, []);

  if (!supported) {
    return <div className="absolute inset-0 hero-fallback-bg" />;
  }

  return (
    <div className="absolute inset-0 hero-fallback-bg">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 4, 4]} intensity={1.6} color="#22d3ee" />
        <pointLight position={[-4, -2, 2]} intensity={1.2} color="#8b5cf6" />
        <ShaderBackdrop />
        <FloatingArtifact />
        <Environment preset="city" />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6} />
      </Canvas>
    </div>
  );
}