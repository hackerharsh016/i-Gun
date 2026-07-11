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
  const speed = 1.2;
  const lastAttack = useRef(0);
  const walkCycle = useRef(Math.random() * Math.PI * 2);

  const isDead = useRef(false);

  const hit = (isHeadshot: boolean) => {
    if (isDead.current) return;

    setHp((prev) => {
      const damage = isHeadshot ? 100 : 35;
      const newHp = Math.max(0, prev - damage);
      if (newHp <= 0 && prev > 0) {
        isDead.current = true;
        addScore(isHeadshot ? 200 : 100);

        if (bodyRef.current) {

          bodyRef.current.setEnabledRotations(true, true, true, true);

          const pos = bodyRef.current.translation();
          const dir = new THREE.Vector3(pos.x - playerPosRef.current.x, 0, pos.z - playerPosRef.current.z).normalize();

          bodyRef.current.applyImpulse({ x: dir.x * 2, y: 0.2, z: dir.z * 2 }, true);

          bodyRef.current.applyTorqueImpulse({ x: dir.z * 2, y: 0, z: -dir.x * 2 }, true);
        }

        setTimeout(() => onDestroy(id), 2000);
      }
      return newHp;
    });
  };

  useFrame((_, delta) => {
    if (bodyRef.current) {
      if (isDead.current) {

        if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -Math.PI / 1.5, delta * 8);
        if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -Math.PI / 1.5, delta * 8);

        if (leftArmRef.current) {
          leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, Math.PI / 1.5, delta * 6);
          leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -Math.PI, delta * 6);
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -Math.PI / 1.5, delta * 6);
          rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -Math.PI, delta * 6);
        }
        return; 
      }

      const pos = bodyRef.current.translation();
      const enemyPos = new THREE.Vector3(pos.x, pos.y, pos.z);

      const dir = new THREE.Vector3().subVectors(playerPosRef.current, enemyPos);
      dir.y = 0; 

      if (groupRef.current) {
        const lookTarget = playerPosRef.current.clone();
        lookTarget.y = pos.y;
        groupRef.current.lookAt(lookTarget);
      }

      if (dir.length() > 2) {
        dir.normalize();
        bodyRef.current.setLinvel({ x: dir.x * speed, y: bodyRef.current.linvel().y, z: dir.z * speed }, true);

        walkCycle.current += delta * 8;
        const swing = Math.sin(walkCycle.current) * 0.5;

        if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
        if (leftArmRef.current) leftArmRef.current.rotation.x = -swing - Math.PI/4; 
        if (rightArmRef.current) rightArmRef.current.rotation.x = swing - Math.PI/4;
      } else {
        bodyRef.current.setLinvel({ x: 0, y: bodyRef.current.linvel().y, z: 0 }, true);

        if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
        if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
        if (leftArmRef.current) leftArmRef.current.rotation.x = -Math.PI/2;
        if (rightArmRef.current) rightArmRef.current.rotation.x = -Math.PI/2;

        const now = Date.now();
        if (now - lastAttack.current > 1000) {
          takeDamage(10);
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

      <Html position={[0, 1.8, 0]} center sprite zIndexRange={[100, 0]}>
        <div className="w-12 h-1.5 bg-neutral-900/80 rounded-full border border-black overflow-hidden backdrop-blur-sm shadow-[0_0_15px_red]">
          <div className="h-full bg-red-500 transition-all duration-200" style={{ width: `${hp}%` }} />
        </div>
      </Html>

      <group ref={groupRef} position={[0, -0.5, 0]}>

        <mesh position={[0, 1.4, 0]} castShadow>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#e0ac69" roughness={0.6} />
        </mesh>

        <mesh position={[0, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.22, 0.7, 16]} />
          <meshStandardMaterial color="#2d3748" roughness={0.9} />
        </mesh>

        <group position={[-0.3, 1.05, 0]} ref={leftArmRef}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.06, 0.6, 16]} />
            <meshStandardMaterial color="#2d3748" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.6, 0]} castShadow>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#e0ac69" roughness={0.6} />
          </mesh>
        </group>

        <group position={[0.3, 1.05, 0]} ref={rightArmRef}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.06, 0.6, 16]} />
            <meshStandardMaterial color="#2d3748" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.6, 0]} castShadow>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#e0ac69" roughness={0.6} />
          </mesh>
        </group>

        <group position={[-0.12, 0.45, 0]} ref={leftLegRef}>
          <mesh position={[0, -0.4, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.08, 0.8, 16]} />
            <meshStandardMaterial color="#1a202c" roughness={0.9} />
          </mesh>
        </group>

        <group position={[0.12, 0.45, 0]} ref={rightLegRef}>
          <mesh position={[0, -0.4, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.08, 0.8, 16]} />
            <meshStandardMaterial color="#1a202c" roughness={0.9} />
          </mesh>
        </group>
      </group>
    </RigidBody>
  );
};
