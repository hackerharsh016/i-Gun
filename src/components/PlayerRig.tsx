import React, { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AudioEngine } from '../utils/AudioEngine';
import { RapierRigidBody, RigidBody, useRapier, CapsuleCollider } from '@react-three/rapier';
import { ControllerState } from '../store/ControllerState';
import { useGameStore } from '../store/useGameStore';
import { Weapon } from './Weapon';
import * as THREE from 'three';
import { ImpactParticle } from './ImpactEffects';
import type { ImpactProps } from './ImpactEffects';
import { v4 as uuidv4 } from 'uuid';

interface BulletData {
  id: string;
  pos: THREE.Vector3;
  dir: THREE.Vector3;
}

const Bullet: React.FC<BulletData & { onHit: (id: string) => void }> = ({ id, pos, dir, onHit }) => {
  const ref = useRef<RapierRigidBody>(null);

  React.useEffect(() => {
    if (ref.current) {
      ref.current.setLinvel({ x: dir.x * 120, y: dir.y * 120, z: dir.z * 120 }, true);
    }
    const timer = setTimeout(() => onHit(id), 2000);
    return () => clearTimeout(timer);
  }, [dir, id, onHit]);

  return (
    <RigidBody
      ref={ref}
      position={pos.toArray()}
      type="dynamic"
      colliders="ball"
      ccd={true}
      gravityScale={0.5} 
      onCollisionEnter={(e) => {
        const rb = e.rigidBodyObject;
        if (rb && rb.userData && rb.userData.type === 'enemy') {

          const contactY = (e as any).contact?.y || pos.y;
          const isHeadshot = contactY - rb.position.y > 1.1;
          rb.userData.hit(isHeadshot);
        }
        onHit(id);
      }}
    >
      <mesh>
        <sphereGeometry args={[0.04]} />
        <meshBasicMaterial color="#ffcc00" />
      </mesh>
    </RigidBody>
  );
};

export const PlayerRig: React.FC<{ posRef: React.MutableRefObject<THREE.Vector3> }> = ({ posRef }) => {
  const bodyRef = useRef<RapierRigidBody>(null);
  const weaponHolderRef = useRef<THREE.Group>(null);
  const weaponComponentRef = useRef<{ fire: () => void }>(null);
  const { camera } = useThree();
  const { rapier, world } = useRapier();
  const { shoot } = useGameStore();
  const [impacts, setImpacts] = useState<ImpactProps[]>([]);
  const [bullets, setBullets] = useState<BulletData[]>([]);

  const speed = 15; 
  const recoilOffset = useRef(0);
  const bobTime = useRef(0);

  useFrame((_, delta) => {
    if (bodyRef.current) {
      const v = ControllerState.velocity;
      const euler = new THREE.Euler().setFromQuaternion(ControllerState.quaternion, 'YXZ');
      const yaw = euler.y;

      const forward = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).normalize();
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

      const moveDir = new THREE.Vector3();
      moveDir.addScaledVector(forward, -v.y * speed); 
      moveDir.addScaledVector(right, v.x * speed);

      if (ControllerState.consumeGesture('jump')) {
        const origin = bodyRef.current.translation();
        const ray = new rapier.Ray({ x: origin.x, y: origin.y - 0.5, z: origin.z }, { x: 0, y: -1, z: 0 });
        const hit = world.castRay(ray, 0.2, true, undefined, undefined, undefined, bodyRef.current);
        if (hit) {
          bodyRef.current.setLinvel({ x: bodyRef.current.linvel().x, y: 12, z: bodyRef.current.linvel().z }, true);
        }
      }

      bodyRef.current.setLinvel({ x: moveDir.x, y: bodyRef.current.linvel().y, z: moveDir.z }, true);

      const pos = bodyRef.current.translation();
      posRef.current.set(pos.x, pos.y, pos.z);

      const currentSpeed = moveDir.length();
      const prevBob = Math.sin(bobTime.current);

      if (currentSpeed > 0 && bodyRef.current.linvel().y < 0.1) {
        bobTime.current += delta * 12;
      } else {
        bobTime.current = THREE.MathUtils.lerp(bobTime.current, 0, delta * 5);
      }

      const currentBob = Math.sin(bobTime.current);
      const bobOffset = currentBob * 0.12; 

      if ((prevBob < 0 && currentBob >= 0) || (prevBob > 0 && currentBob <= 0)) {
        if (currentSpeed > 2 && bodyRef.current.linvel().y < 0.1) {
          AudioEngine.playFootstep();
        }
      }

      camera.position.set(pos.x, pos.y + 1.6 + bobOffset, pos.z);
      camera.quaternion.copy(ControllerState.quaternion);

      camera.rotateX(recoilOffset.current * 0.15);

      if (weaponHolderRef.current) {
        if (ControllerState.consumeGesture('shoot')) {
          if (shoot()) {
            recoilOffset.current = 0.5;
            weaponComponentRef.current?.fire();

            const rayOrigin = camera.position.clone();
            const rayDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();

            rayOrigin.addScaledVector(rayDir, 1);

            setBullets(prev => [...prev, { id: uuidv4(), pos: rayOrigin, dir: rayDir }]);
          }
        }

        recoilOffset.current = THREE.MathUtils.lerp(recoilOffset.current, 0, delta * 15);

        const swayX = Math.sin(bobTime.current * 0.5) * 0.03;
        const swayY = Math.abs(Math.cos(bobTime.current)) * 0.03;

        const weaponOffset = new THREE.Vector3(0.08 + swayX, -0.12 - swayY, -0.35 + recoilOffset.current);
        weaponOffset.applyQuaternion(camera.quaternion);
        weaponHolderRef.current.position.copy(camera.position).add(weaponOffset);

        weaponHolderRef.current.quaternion.copy(camera.quaternion);

        weaponHolderRef.current.rotateY(0.08); 
        weaponHolderRef.current.rotateZ(0.05); 
        weaponHolderRef.current.rotateX(recoilOffset.current * 0.25);
      }
    }
  });

  return (
    <>
      <RigidBody 
        ref={bodyRef}
        type="dynamic" 
        colliders={false}
        position={[0, 5, 0]} 
        enabledRotations={[false, false, false]}
        mass={5} 
        gravityScale={2.5} 
      >
        <CapsuleCollider args={[0.5, 0.5]} />
      </RigidBody>

      {impacts.map((impact) => (
        <ImpactParticle 
          key={impact.id} 
          {...impact} 
          onComplete={(id) => setImpacts((prev) => prev.filter(i => i.id !== id))} 
        />
      ))}

      {bullets.map((b) => (
        <Bullet key={b.id} {...b} onHit={(id) => setBullets(prev => prev.filter(x => x.id !== id))} />
      ))}

      <group ref={weaponHolderRef}>
        <Weapon ref={weaponComponentRef} />
      </group>
    </>
  );
};
