import { useState, useEffect, useCallback } from 'react';
import type { PlayerProgress } from '../types/game';
import { sound } from '../utils/sound';

const STORAGE_KEY = 'logika-lab-progress-v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  xp: 0,
  streak: 0,
  muted: false,
  solvedGates: [],
  solvedQueens: [],
  solvedMatrix: [],
  mastermindWins: 0,
  mastermindBestAttempts: {},
};

function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      solvedGates: Array.isArray(parsed.solvedGates) ? parsed.solvedGates : [],
      solvedQueens: Array.isArray(parsed.solvedQueens) ? parsed.solvedQueens : [],
      solvedMatrix: Array.isArray(parsed.solvedMatrix) ? parsed.solvedMatrix : [],
      mastermindBestAttempts: parsed.mastermindBestAttempts ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<PlayerProgress>(loadProgress);

  useEffect(() => {
    sound.muted = progress.muted;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const toggleMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const markSolved = useCallback((category: 'gates' | 'queens' | 'matrix', levelId: string, xpReward: number) => {
    setProgress((prev) => {
      const key = category === 'gates' ? 'solvedGates' : category === 'queens' ? 'solvedQueens' : 'solvedMatrix';
      const already = prev[key].includes(levelId);
      return {
        ...prev,
        [key]: already ? prev[key] : [...prev[key], levelId],
        xp: prev.xp + (already ? 10 : xpReward),
        streak: prev.streak + 1,
      };
    });
  }, []);

  const recordMastermindWin = useCallback((difficulty: string, attempts: number, xpReward: number) => {
    setProgress((prev) => {
      const currentBest = prev.mastermindBestAttempts[difficulty];
      const best = currentBest === undefined ? attempts : Math.min(currentBest, attempts);
      return {
        ...prev,
        xp: prev.xp + xpReward,
        streak: prev.streak + 1,
        mastermindWins: prev.mastermindWins + 1,
        mastermindBestAttempts: {
          ...prev.mastermindBestAttempts,
          [difficulty]: best,
        },
      };
    });
  }, []);

  const resetStreak = useCallback(() => {
    setProgress((prev) => ({ ...prev, streak: 0 }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    toggleMute,
    markSolved,
    recordMastermindWin,
    resetStreak,
    resetAllProgress,
  };
}
