import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RapierRigidBody, RigidBody, CapsuleCollider } from '@react-three/rapier';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';

interface EnemyProps {
  id: string;
  initialPosition: [number, number, number];
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  onDestroy: (id: string) => void;
}

export const Enemy: React.FC<EnemyProps> = ({ id, initialPosition, playerPosRef, onDestroy }) => {
  const bodyRef = useRef<RapierRigidBody>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  const [hp, setHp] = useState(100);
  const { addScore, takeDamage } = useGameStore();
  const speed = 2.5;
  const lastAttack = useRef(0);
  const walkCycle = useRef(Math.random() * Math.PI * 2);

  const hit = () => {
    setHp((prev) => {
      const newHp = 0; // One-shot kill requested by user
      if (newHp <= 0 && prev > 0) {
        addScore(100);
        onDestroy(id);
      }
      return newHp;
    });
  };

  useFrame((_, delta) => {
    if (bodyRef.current && hp > 0) {
      const pos = bodyRef.current.translation();
      const enemyPos = new THREE.Vector3(pos.x, pos.y, pos.z);
      
      const dir = new THREE.Vector3().subVectors(playerPosRef.current, enemyPos);
      dir.y = 0; 
      
      if (groupRef.current) {
        // Make the 3D model look at the player
        const lookTarget = playerPosRef.current.clone();
        lookTarget.y = pos.y;
        groupRef.current.lookAt(lookTarget);
      }
      
      if (dir.length() > 2) {
        dir.normalize();
        // Preserve vertical velocity for gravity!
        bodyRef.current.setLinvel({ x: dir.x * speed, y: bodyRef.current.linvel().y, z: dir.z * speed }, true);
        
        // Walk animation
        walkCycle.current += delta * 8;
        const swing = Math.sin(walkCycle.current) * 0.5;
        
        if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
        // Arms slightly raised while walking like a zombie
        if (leftArmRef.current) leftArmRef.current.rotation.x = -swing - Math.PI/4; 
        if (rightArmRef.current) rightArmRef.current.rotation.x = swing - Math.PI/4;
      } else {
        bodyRef.current.setLinvel({ x: 0, y: bodyRef.current.linvel().y, z: 0 }, true);
        
        // Reset limbs and attack pose (arms straight forward)
        if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
        if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
        if (leftArmRef.current) leftArmRef.current.rotation.x = -Math.PI/2;
        if (rightArmRef.current) rightArmRef.current.rotation.x = -Math.PI/2;

        const now = Date.now();
        if (now - lastAttack.current > 1000) {
          takeDamage(10); // Attack player
          lastAttack.current = now;
        }
      }
    }
  });

  return (
    <RigidBody 
      ref={bodyRef} 
      position={initialPosition} 
      type="dynamic" 
      lockRotations 
      colliders={false}
      userData={{ type: 'enemy', hit }} 
    >
      <CapsuleCollider args={[0.5, 0.5]} />
      
      {/* Floating Health Bar */}
      <Html position={[0, 1.8, 0]} center sprite zIndexRange={[100, 0]}>
        <div className="w-12 h-1.5 bg-neutral-900/80 rounded-full border border-black overflow-hidden backdrop-blur-sm shadow-[0_0_15px_red]">
          <div className="h-full bg-red-500 transition-all duration-200" style={{ width: `${hp}%` }} />
        </div>
      </Html>

      {/* Procedural Zombie Model */}
      <group ref={groupRef} position={[0, -0.5, 0]}>
        {/* Head */}
        <mesh position={[0, 1.3, 0]} castShadow>
          <boxGeometry args={[0.4, 0.4, 0.4]} />
          <meshStandardMaterial color="#4ade80" roughness={0.8} emissive="#052e16" />
        </mesh>
        
        {/* Torso */}
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.5, 0.8, 0.25]} />
          <meshStandardMaterial color="#1f2937" roughness={0.9} />
        </mesh>

        {/* Left Arm (Group pivot at shoulder) */}
        <group position={[-0.35, 1.0, 0]} ref={leftArmRef}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <boxGeometry args={[0.15, 0.6, 0.15]} />
            <meshStandardMaterial color="#4ade80" roughness={0.8} />
          </mesh>
        </group>

        {/* Right Arm (Group pivot at shoulder) */}
        <group position={[0.35, 1.0, 0]} ref={rightArmRef}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <boxGeometry args={[0.15, 0.6, 0.15]} />
            <meshStandardMaterial color="#4ade80" roughness={0.8} />
          </mesh>
        </group>

        {/* Left Leg (Group pivot at hip) */}
        <group position={[-0.15, 0.3, 0]} ref={leftLegRef}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <boxGeometry args={[0.2, 0.6, 0.2]} />
            <meshStandardMaterial color="#374151" roughness={0.9} />
          </mesh>
        </group>

        {/* Right Leg (Group pivot at hip) */}
        <group position={[0.15, 0.3, 0]} ref={rightLegRef}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <boxGeometry args={[0.2, 0.6, 0.2]} />
            <meshStandardMaterial color="#374151" roughness={0.9} />
          </mesh>
        </group>
      </group>
    </RigidBody>
  );
};
