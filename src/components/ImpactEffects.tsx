import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ImpactProps {
  id: string;
  pos: [number, number, number];
  type: 'blood' | 'spark';
  onComplete?: (id: string) => void;
}

export const ImpactParticle: React.FC<ImpactProps> = ({ id, pos, type, onComplete }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [particles] = useState(() => {
    return Array.from({ length: type === 'blood' ? 12 : 8 }).map(() => ({
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 6,
        Math.random() * 4 + 2,
        (Math.random() - 0.5) * 6
      ),
      position: new THREE.Vector3(0, 0, 0),
      scale: Math.random() * 0.1 + 0.05
    }));
  });

  const age = useRef(0);

  useFrame((_, delta) => {
    age.current += delta;
    if (age.current > 0.4) {
      if (onComplete) onComplete(id);
      return;
    }

    if (groupRef.current) {
      particles.forEach((p, i) => {
        const mesh = groupRef.current!.children[i] as THREE.Mesh;
        if (mesh) {
          p.velocity.y -= delta * 15; 
          p.position.addScaledVector(p.velocity, delta);
          mesh.position.copy(p.position);
          mesh.scale.setScalar(Math.max(0, p.scale * (1 - age.current / 0.4)));
        }
      });
    }
  });

  return (
    <group ref={groupRef} position={pos}>
      {particles.map((_, i) => (
        <mesh key={i} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial 
            color={type === 'blood' ? '#ef4444' : '#fbbf24'} 
            emissive={type === 'blood' ? '#991b1b' : '#f59e0b'}
            emissiveIntensity={2}
          />
        </mesh>
      ))}
    </group>
  );
};
