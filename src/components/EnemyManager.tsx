import React, { useState, useEffect } from 'react';
import { Enemy } from './Enemy';
import { v4 as uuidv4 } from 'uuid';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';

export const EnemyManager: React.FC<{ playerPosRef: React.MutableRefObject<THREE.Vector3> }> = ({ playerPosRef }) => {
  const [enemies, setEnemies] = useState<{ id: string; pos: [number, number, number] }[]>([]);
  const { wave, gameOver } = useGameStore();

  useEffect(() => {
    if (gameOver) {
      setEnemies([]);
      return;
    }

    const spawnDelay = 4000; // Keep enemies low, slow fixed rate

    const spawnTimer = setInterval(() => {
      setEnemies((prev) => {
        if (prev.length >= 8) return prev; // Cap at 8 enemies
        
        const angle = Math.random() * Math.PI * 2;
        const radius = 10 + Math.random() * 8;
        
        let x = playerPosRef.current.x + Math.cos(angle) * radius;
        let z = playerPosRef.current.z + Math.sin(angle) * radius;
        
        // Clamp strictly within the warehouse bounds (40x40 means -20 to 20, use 18 for safety margin)
        x = Math.max(-18, Math.min(18, x));
        z = Math.max(-18, Math.min(18, z));
        
        return [...prev, { id: uuidv4(), pos: [x, 5, z] }];
      });
    }, spawnDelay);

    return () => clearInterval(spawnTimer);
  }, [wave, gameOver, playerPosRef]);

  const handleDestroy = (id: string) => {
    setEnemies((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <>
      {enemies.map((enemy) => (
        <Enemy 
          key={enemy.id} 
          id={enemy.id} 
          initialPosition={enemy.pos} 
          playerPosRef={playerPosRef}
          onDestroy={handleDestroy} 
        />
      ))}
    </>
  );
};
