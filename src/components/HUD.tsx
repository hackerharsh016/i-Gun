import React, { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

export const HUD: React.FC = () => {
  const { health, score, ammo, maxAmmo, wave, gameOver, restart } = useGameStore();
  const [showDamage, setShowDamage] = useState(false);
  const prevHealth = useRef(health);

  useEffect(() => {
    if (health < prevHealth.current) {
      setShowDamage(true);
      const timer = setTimeout(() => setShowDamage(false), 300);
      return () => clearTimeout(timer);
    }
    prevHealth.current = health;
  }, [health]);

  return (
    <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between select-none overflow-hidden">
      <div className={`absolute inset-0 pointer-events-none transition-opacity duration-300 shadow-[inset_0_0_150px_rgba(255,0,0,0.8)] ${showDamage ? 'opacity-100' : 'opacity-0'}`}></div>
      
      <div className="relative flex justify-between items-start z-10">
        <div className="flex flex-col">
          <span className="text-4xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            SCORE: {score.toString().padStart(6, '0')}
          </span>
          <span className="text-xl font-bold text-cyan-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            WAVE {wave}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-5xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            {ammo} / {maxAmmo}
          </span>
          <span className="text-xl font-bold text-neutral-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            AMMO
          </span>
        </div>
      </div>

      {gameOver && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-50 pointer-events-auto">
          <h1 className="text-8xl font-black text-red-600 drop-shadow-[0_0_30px_rgba(220,38,38,0.8)] mb-4 tracking-widest">YOU DIED</h1>
          <p className="text-3xl text-white font-bold mb-2">FINAL SCORE: {score}</p>
          <p className="text-xl text-neutral-400 mb-12">WAVES SURVIVED: {wave}</p>
          
          <button 
            onClick={restart}
            className="px-12 py-6 bg-red-600 hover:bg-red-500 text-white text-3xl font-black rounded-xl shadow-[0_0_40px_rgba(220,38,38,0.5)] transition-all active:scale-95"
          >
            PLAY AGAIN
          </button>
        </div>
      )}

      <div className="w-1/3 min-w-[300px]">
        <div className="flex justify-between text-white font-bold mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          <span>HEALTH</span>
          <span>{health}%</span>
        </div>
        <div className="w-full h-4 bg-neutral-800/80 rounded-full border border-white/20 overflow-hidden backdrop-blur-sm">
          <div 
            className="h-full bg-red-500 transition-all duration-300"
            style={{ width: `${health}%`, boxShadow: '0 0 10px red' }}
          ></div>
        </div>
      </div>
    </div>
  );
};
