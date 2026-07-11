import { create } from 'zustand';

interface GameState {
  health: number;
  score: number;
  ammo: number;
  maxAmmo: number;
  wave: number;
  gameOver: boolean;
  takeDamage: (amount: number) => void;
  addScore: (points: number) => void;
  reload: () => void;
  shoot: () => boolean;
  restart: () => void;
}

import { AudioEngine } from '../utils/AudioEngine';

export const useGameStore = create<GameState>((set, get) => ({
  health: 100,
  score: 0,
  ammo: 15,
  maxAmmo: 15,
  wave: 1,
  gameOver: false,

  takeDamage: (amount) => set((state) => {
    if (state.gameOver) return state;
    const newHealth = Math.max(0, state.health - amount);
    return { health: newHealth, gameOver: newHealth <= 0 };
  }),

  addScore: (points) => set((state) => {
    const newScore = state.score + points;
    const newWave = Math.floor(newScore / 500) + 1;
    return { score: newScore, wave: newWave };
  }),

  reload: () => {
    AudioEngine.playReload();
    setTimeout(() => {
      set((state) => ({ ammo: state.maxAmmo }));
    }, 1500); 
  },

  shoot: () => {
    const { ammo, gameOver } = get();
    if (gameOver) return false;

    if (ammo > 0) {
      AudioEngine.playGunshot();
      set({ ammo: ammo - 1 });
      if (ammo - 1 === 0) {
        setTimeout(() => {
          get().reload();
        }, 500);
      }
      return true;
    } else {
      AudioEngine.playEmptyClick();
      return false;
    }
  },

  restart: () => set({
    health: 100,
    score: 0,
    ammo: 15,
    wave: 1,
    gameOver: false,
  })
}));
