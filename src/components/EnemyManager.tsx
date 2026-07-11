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

    const spawnDelay = 4000;

    const spawnTimer = setInterval(() => {
      setEnemies((prev) => {
        if (prev.length >= 15) return prev; 

        const radius = 25 + Math.random() * 15; 

        const z = playerPosRef.current.z - radius;

        const x = (Math.random() - 0.5) * 12; 

        const y = 0.5; 

        return [...prev, { id: uuidv4(), pos: [x, y, z] }];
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
