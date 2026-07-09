import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RapierRigidBody, RigidBody, useRapier, CapsuleCollider } from '@react-three/rapier';
import { ControllerState } from '../store/ControllerState';
import { useGameStore } from '../store/useGameStore';
import { Weapon } from './Weapon';
import * as THREE from 'three';

export const PlayerRig: React.FC<{ posRef: React.MutableRefObject<THREE.Vector3> }> = ({ posRef }) => {
  const bodyRef = useRef<RapierRigidBody>(null);
  const weaponHolderRef = useRef<THREE.Group>(null);
  const weaponComponentRef = useRef<{ fire: () => void }>(null);
  const { camera } = useThree();
  const { rapier, world } = useRapier();
  const { shoot, reload } = useGameStore();

  const speed = 25;
  const recoilOffset = useRef(0);
  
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

      bodyRef.current.setLinvel({ x: moveDir.x, y: bodyRef.current.linvel().y, z: moveDir.z }, true);

      const pos = bodyRef.current.translation();
      posRef.current.set(pos.x, pos.y, pos.z);

      camera.position.set(pos.x, pos.y + 1.6, pos.z);
      camera.quaternion.copy(ControllerState.quaternion);
      
      if (weaponHolderRef.current) {
        if (ControllerState.consumeGesture('shoot')) {
          if (shoot()) {
            recoilOffset.current = 0.5;
            weaponComponentRef.current?.fire();
            
            const rayOrigin = camera.position;
            const rayDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
            
            const ray = new rapier.Ray(rayOrigin, rayDir);
            const hit = world.castRay(ray, 100, true, undefined, undefined, undefined, bodyRef.current);
            
            if (hit) {
              const collider = hit.collider;
              const rb = collider.parent();
              if (rb) {
                 const userData = rb.userData as any;
                 if (userData && typeof userData.hit === 'function') {
                   userData.hit();
                 }
              }
            }
          }
        }

        recoilOffset.current = THREE.MathUtils.lerp(recoilOffset.current, 0, delta * 15);

        const weaponOffset = new THREE.Vector3(0.4, -0.3, -1 + recoilOffset.current);
        weaponOffset.applyQuaternion(camera.quaternion);
        weaponHolderRef.current.position.copy(camera.position).add(weaponOffset);
        weaponHolderRef.current.quaternion.copy(camera.quaternion);
        // Add pitch recoil rotation
        weaponHolderRef.current.rotateX(recoilOffset.current * 0.2);
      }
    }
  });

  return (
    <>
      <RigidBody 
        ref={bodyRef}
        type="kinematicVelocity" 
        colliders={false}
        position={[0, 1, 0]}
        enabledRotations={[false, false, false]}
      >
        <CapsuleCollider args={[0.5, 0.5]} />
        <mesh visible={false}>
          <capsuleGeometry args={[0.5, 1]} />
        </mesh>
      </RigidBody>

      <group ref={weaponHolderRef}>
        <Weapon ref={weaponComponentRef} />
      </group>
    </>
  );
};
