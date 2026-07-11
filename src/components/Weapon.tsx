import { useRef, forwardRef, useImperativeHandle, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const Weapon = forwardRef((_, ref) => {
  const flashOpacity = useRef(0);
  const flashRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(new THREE.Object3D());

  useImperativeHandle(ref, () => ({
    fire: () => {
      flashOpacity.current = 1.0;
    }
  }));

  useEffect(() => {
    if (lightRef.current) {
      lightRef.current.target = targetRef.current;
    }
  }, []);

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

      <primitive object={targetRef.current} position={[0, 0, -10]} />

      <spotLight 
        ref={lightRef}
        position={[0.04, 0.05, -0.4]} 
        angle={0.5} 
        penumbra={0.6} 
        intensity={100} 
        distance={200} 
        decay={1.5}
        color="#e5f5ff"
        castShadow 
      />

      <mesh castShadow receiveShadow position={[0.04, 0.05, -0.3]}>
        <cylinderGeometry args={[0.015, 0.015, 0.1, 8]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.3} />
      </mesh>

      <pointLight position={[0.2, 0.5, 0.2]} intensity={2.0} color="#ffffff" distance={2} />

      <mesh castShadow receiveShadow position={[0, 0.05, -0.5]}>
        <cylinderGeometry args={[0.01, 0.01, 0.8, 12]} />
        <meshStandardMaterial color="#222" metalness={0.9} roughness={0.4} />
      </mesh>

      <mesh castShadow receiveShadow position={[0, 0.075, -0.4]}>
        <cylinderGeometry args={[0.008, 0.008, 0.5, 8]} />
        <meshStandardMaterial color="#222" metalness={0.9} roughness={0.4} />
      </mesh>

      <mesh castShadow receiveShadow position={[0, 0.05, -0.2]}>
        <boxGeometry args={[0.04, 0.06, 0.3]} />
        <meshStandardMaterial color="#4a2b18" roughness={0.8} />
      </mesh>

      <mesh castShadow receiveShadow position={[0, 0.05, 0.1]}>
        <boxGeometry args={[0.035, 0.1, 0.3]} />
        <meshStandardMaterial color="#1f1f1f" metalness={0.9} roughness={0.5} />
      </mesh>

      <mesh castShadow receiveShadow position={[0, 0.105, 0.1]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.0175, 0.0175, 0.3, 8, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#1f1f1f" metalness={0.9} roughness={0.5} />
      </mesh>

      <group position={[0, -0.05, -0.05]} rotation={[-0.1, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.03, 0.15, 0.08]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.6} roughness={0.8} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, -0.08, 0.02]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.03, 0.1, 0.08]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.6} roughness={0.8} />
        </mesh>
      </group>

      <mesh castShadow receiveShadow position={[0, -0.05, 0.2]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.03, 0.1, 0.05]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>

      <mesh castShadow receiveShadow position={[0, 0.02, 0.35]} rotation={[0.05, 0, 0]}>
        <boxGeometry args={[0.03, 0.1, 0.25]} />
        <meshStandardMaterial color="#4a2b18" roughness={0.8} />
      </mesh>

      <mesh castShadow receiveShadow position={[0, 0.13, -0.02]}>
        <boxGeometry args={[0.01, 0.03, 0.02]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.08, -0.85]}>
        <boxGeometry args={[0.005, 0.04, 0.01]} />
        <meshStandardMaterial color="#111" />
      </mesh>

      <mesh ref={flashRef} position={[0, 0.05, -0.95]} rotation={[Math.PI / 2, 0, 0]} visible={false}>
        <coneGeometry args={[0.2, 0.5, 8]} />
        <meshBasicMaterial color="#ffaa00" transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
        <pointLight intensity={50} distance={30} color="#ffcc55" decay={2} />
      </mesh>
    </group>
  );
});
