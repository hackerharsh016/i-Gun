import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { WarehouseEnvironment } from './Environment';
import { PlayerRig } from './PlayerRig';
import { EnemyManager } from './EnemyManager';
import { HUD } from './HUD';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

export const GameCanvas: React.FC = () => {
  const playerPosRef = useRef(new THREE.Vector3(0, 1, 0));

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative cursor-crosshair">
      <Canvas shadows>
        <color attach="background" args={['#0a0a0a']} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} />
        <fog attach="fog" args={['#0a0a0a', 5, 30]} />

        <Physics>
          <WarehouseEnvironment />
          <PlayerRig posRef={playerPosRef} />
          <EnemyManager playerPosRef={playerPosRef} />
        </Physics>

        <EffectComposer>
          <Bloom luminanceThreshold={1} mipmapBlur intensity={1.5} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="w-1 h-1 bg-red-500 rounded-full shadow-[0_0_5px_red]"></div>
        <div className="w-4 h-4 border border-white/50 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      <HUD />
    </div>
  );
};
