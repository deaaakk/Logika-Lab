export type GameId = 'gates' | 'mastermind' | 'queens' | 'matrix';

export interface PlayerProgress {
  xp: number;
  streak: number;
  muted: boolean;
  solvedGates: string[];
  solvedQueens: string[];
  solvedMatrix: string[];
  mastermindWins: number;
  mastermindBestAttempts: Record<string, number>;
}

export interface RankInfo {
  title: string;
  minXp: number;
  nextXp: number | null;
  color: string;
}

export const RANKS: RankInfo[] = [
  { title: 'Pemula Logika', minXp: 0, nextXp: 150, color: '#94a3b8' },
  { title: 'Pengamat Pola', minXp: 150, nextXp: 400, color: '#22d3ee' },
  { title: 'Analis Deduktif', minXp: 400, nextXp: 800, color: '#10b981' },
  { title: 'Arsitek Sirkuit', minXp: 800, nextXp: 1300, color: '#8b5cf6' },
  { title: 'Grandmaster Logika', minXp: 1300, nextXp: null, color: '#f59e0b' },
];

export function getRankForXp(xp: number): RankInfo {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) current = r;
  }
  return current;
}
