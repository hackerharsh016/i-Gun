import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const Weapon = forwardRef<{ fire: () => void }>((props, ref) => {
  const flashOpacity = useRef(0);
  const flashRef = useRef<THREE.Mesh>(null);

  useImperativeHandle(ref, () => ({
    fire: () => {
      flashOpacity.current = 1.0;
    }
  }));

  useFrame((_, delta) => {
    flashOpacity.current = THREE.MathUtils.lerp(flashOpacity.current, 0, delta * 20);
    if (flashRef.current) {
      (flashRef.current.material as THREE.MeshBasicMaterial).opacity = flashOpacity.current;
      flashRef.current.visible = flashOpacity.current > 0.05;
      flashRef.current.scale.setScalar(1 + flashOpacity.current * 1.5);
    }
  });

  return (
    <group>
      {/* Main Barrel */}
      <mesh castShadow receiveShadow position={[0, 0, -0.4]}>
        <boxGeometry args={[0.08, 0.08, 0.8]} />
        <meshStandardMaterial color="#222" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Stock */}
      <mesh castShadow receiveShadow position={[0, -0.1, 0.2]}>
        <boxGeometry args={[0.1, 0.2, 0.4]} />
        <meshStandardMaterial color="#111" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Scope */}
      <mesh castShadow receiveShadow position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.3, 16]} />
        <meshStandardMaterial color="#111" metalness={1} roughness={0} />
      </mesh>

      {/* Glowing Accents */}
      <mesh position={[0, 0, -0.2]}>
        <boxGeometry args={[0.085, 0.085, 0.2]} />
        <meshStandardMaterial color="#00ffcc" emissive="#00ffcc" emissiveIntensity={2} toneMapped={false} />
      </mesh>

      {/* Muzzle Flash */}
      <mesh ref={flashRef} position={[0, 0, -0.9]} rotation={[Math.PI / 2, 0, 0]} visible={false}>
        <coneGeometry args={[0.2, 0.5, 8]} />
        <meshBasicMaterial color="#ffffaa" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
});
