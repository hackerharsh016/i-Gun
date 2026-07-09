import React from 'react';
import { RigidBody } from '@react-three/rapier';

export const WarehouseEnvironment: React.FC = () => {
  return (
    <group>
      {/* Floor */}
      <RigidBody type="fixed" name="floor">
        <mesh receiveShadow position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} metalness={0.2} />
        </mesh>
      </RigidBody>

      {/* Crates */}
      <RigidBody type="fixed" position={[5, 1, -10]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial color="#8B5A2B" />
        </mesh>
      </RigidBody>
      
      <RigidBody type="fixed" position={[-5, 2, -15]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4, 4, 4]} />
          <meshStandardMaterial color="#8B5A2B" />
        </mesh>
      </RigidBody>

      {/* Pillars */}
      {[...Array(10)].map((_, i) => (
        <RigidBody key={i} type="fixed" position={[-20 + (i % 2) * 40, 5, -30 + Math.floor(i / 2) * 15]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[1, 1, 10, 16]} />
            <meshStandardMaterial color="#555" />
          </mesh>
        </RigidBody>
      ))}

      {/* Ambient Lighting */}
      <ambientLight intensity={0.2} />
      <directionalLight 
        position={[20, 30, 10]} 
        intensity={1.5} 
        castShadow 
        shadow-mapSize={[2048, 2048]} 
        shadow-camera-near={0.5} 
        shadow-camera-far={100} 
        shadow-camera-left={-20} 
        shadow-camera-right={20} 
        shadow-camera-top={20} 
        shadow-camera-bottom={-20} 
      />
    </group>
  );
};
