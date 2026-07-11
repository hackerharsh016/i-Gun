import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { InteriorEnvironment } from './Environment';
import { PlayerRig } from './PlayerRig';
import { EnemyManager } from './EnemyManager';
import { HUD } from './HUD';
import * as THREE from 'three';
import { AudioEngine } from '../utils/AudioEngine';
import { EffectComposer, Bloom, Vignette, DepthOfField, Noise, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

export const GameCanvas: React.FC = () => {
  const playerPosRef = useRef(new THREE.Vector3(0, 1, 0));
  const [soundEnabled, setSoundEnabled] = React.useState(false);

  const handleInitAudio = () => {
    if (!soundEnabled) {
      AudioEngine.init();
      setSoundEnabled(true);
    }
  };

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative cursor-crosshair" onClick={handleInitAudio}>
      {!soundEnabled && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-black/80 text-white px-6 py-2 rounded-full border border-white/20 animate-pulse pointer-events-none">
          Click anywhere to enable game audio
        </div>
      )}

      <div className="absolute top-24 left-8 z-[60] pointer-events-none flex items-center space-x-3">
        <div className="w-4 h-4 bg-red-600 rounded-full animate-pulse shadow-[0_0_10px_red]"></div>
        <div className="text-red-500 font-mono text-xl font-bold tracking-widest drop-shadow-md">REC</div>
      </div>
      <div className="absolute top-32 left-8 z-[60] pointer-events-none">
        <div className="text-red-500/70 font-mono text-xs">BODY CAM - PROFESSIONAL PURPOSE ONLY</div>
        <div className="text-red-500/70 font-mono text-xs">DATE: {new Date().toLocaleDateString()}</div>
      </div>

      <Canvas shadows gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}>
        <color attach="background" args={['#05070a']} />

        <fogExp2 attach="fog" args={['#080c11', 0.03]} />
        <ambientLight intensity={0.15} color="#223344" />

        <Physics>
          <InteriorEnvironment />
          <PlayerRig posRef={playerPosRef} />
          <EnemyManager playerPosRef={playerPosRef} />
        </Physics>

        <EffectComposer>
          <DepthOfField focusDistance={0} focalLength={0.03} bokehScale={4.0} height={480} />

          <Bloom luminanceThreshold={0.3} mipmapBlur intensity={5.0} />
          <ChromaticAberration offset={new THREE.Vector2(0.005, 0.005)} />
          <Noise opacity={0.6} blendFunction={BlendFunction.OVERLAY} />
          <Vignette eskil={false} offset={0.3} darkness={1.8} />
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
