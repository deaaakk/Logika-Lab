export interface TokenColor {
  id: string;
  name: string;
  hex: string;
  symbol: string;
}

export const TOKEN_PALETTE: TokenColor[] = [
  { id: 'cyan', name: 'Sian', hex: '#06b6d4', symbol: '◆' },
  { id: 'amber', name: 'Kuning', hex: '#f59e0b', symbol: '●' },
  { id: 'emerald', name: 'Hijau', hex: '#10b981', symbol: '▲' },
  { id: 'rose', name: 'Merah', hex: '#f43f5e', symbol: '■' },
  { id: 'violet', name: 'Ungu', hex: '#8b5cf6', symbol: '★' },
  { id: 'sky', name: 'Biru', hex: '#3b82f6', symbol: '⬡' },
];

export type DifficultyKey = 'pemula' | 'menengah' | 'ahli';

export interface MastermindConfig {
  key: DifficultyKey;
  label: string;
  slots: number;
  colorCount: number;
  maxAttempts: number;
  allowDuplicates: boolean;
  xp: number;
}

export const MASTERMIND_CONFIGS: Record<DifficultyKey, MastermindConfig> = {
  pemula: {
    key: 'pemula',
    label: 'Pemula (3 Slot · Unik)',
    slots: 3,
    colorCount: 4,
    maxAttempts: 7,
    allowDuplicates: false,
    xp: 45,
  },
  menengah: {
    key: 'menengah',
    label: 'Menengah (4 Slot · Unik)',
    slots: 4,
    colorCount: 6,
    maxAttempts: 8,
    allowDuplicates: false,
    xp: 65,
  },
  ahli: {
    key: 'ahli',
    label: 'Ahli (4 Slot · Boleh Ganda)',
    slots: 4,
    colorCount: 6,
    maxAttempts: 9,
    allowDuplicates: true,
    xp: 90,
  },
};

export interface GuessEvaluation {
  exact: number; // right color, right position
  misplaced: number; // right color, wrong position
}

export function evaluateGuess(secret: string[], guess: string[]): GuessEvaluation {
  let exact = 0;
  const secretRemaining: string[] = [];
  const guessRemaining: string[] = [];

  for (let i = 0; i < secret.length; i++) {
    if (guess[i] === secret[i]) {
      exact++;
    } else {
      secretRemaining.push(secret[i]);
      guessRemaining.push(guess[i]);
    }
  }

  let misplaced = 0;
  const counts = new Map<string, number>();
  for (const s of secretRemaining) {
    counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  for (const g of guessRemaining) {
    const c = counts.get(g) ?? 0;
    if (c > 0) {
      misplaced++;
      counts.set(g, c - 1);
    }
  }

  return { exact, misplaced };
}

export function generateSecret(config: MastermindConfig): string[] {
  const pool = TOKEN_PALETTE.slice(0, config.colorCount).map((t) => t.id);
  const result: string[] = [];

  if (config.allowDuplicates) {
    for (let i = 0; i < config.slots; i++) {
      result.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return result;
  }

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, config.slots);
}
