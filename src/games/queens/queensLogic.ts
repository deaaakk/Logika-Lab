export interface QueensLevel {
  id: string;
  title: string;
  difficulty: 'Dasar' | 'Menengah' | 'Mahir';
  size: number;
  xp: number;
  /** 2D matrix of region IDs (0..size-1) */
  regions: number[][];
}

export const REGION_COLORS = [
  '#0891b2', // cyan
  '#7c3aed', // violet
  '#d97706', // amber
  '#059669', // emerald
  '#e11d48', // rose
  '#2563eb', // blue
  '#c026d3', // fuchsia
  '#65a30d', // lime
];

export interface QueensValidation {
  valid: boolean;
  complete: boolean;
  conflicts: Set<string>; // "r,c" keys
  message: string;
}

export function validateQueensBoard(regions: number[][], queens: boolean[][]): QueensValidation {
  const n = regions.length;
  const conflicts = new Set<string>();
  const coords: Array<[number, number]> = [];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (queens[r]?.[c]) {
        coords.push([r, c]);
      }
    }
  }

  for (let i = 0; i < coords.length; i++) {
    for (let j = i + 1; j < coords.length; j++) {
      const [r1, c1] = coords[i];
      const [r2, c2] = coords[j];
      const sameRow = r1 === r2;
      const sameCol = c1 === c2;
      const sameRegion = regions[r1][c1] === regions[r2][c2];
      const adjacent = Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1;

      if (sameRow || sameCol || sameRegion || adjacent) {
        conflicts.add(`${r1},${c1}`);
        conflicts.add(`${r2},${c2}`);
      }
    }
  }

  const valid = conflicts.size === 0;
  const complete = valid && coords.length === n;

  let message = 'Letakkan 1 Ratu pada setiap baris, kolom, dan wilayah warna.';
  if (!valid) {
    message = 'Ada konflik! Ratu tidak boleh sebaris, sekolom, sewarna, atau bersentuhan (termasuk diagonal).';
  } else if (complete) {
    message = 'Sempurna! Semua Ratu terpasang tanpa konflik.';
  } else if (coords.length > 0) {
    message = `${coords.length} dari ${n} Ratu terpasang. Lanjutkan deduksinya!`;
  }

  return { valid, complete, conflicts, message };
}

export function solveQueens(regions: number[][], maxSolutions = 2): Array<Array<[number, number]>> {
  const n = regions.length;
  const solutions: Array<Array<[number, number]>> = [];
  const usedCols = new Set<number>();
  const usedRegions = new Set<number>();
  const chosen: Array<[number, number]> = [];

  function backtrack(row: number) {
    if (solutions.length >= maxSolutions) return;
    if (row === n) {
      solutions.push([...chosen]);
      return;
    }

    for (let col = 0; col < n; col++) {
      const reg = regions[row][col];
      if (usedCols.has(col) || usedRegions.has(reg)) continue;

      // Check 8-adjacency against previous row (and all placed queens)
      const touches = chosen.some(
        ([pr, pc]) => Math.abs(pr - row) <= 1 && Math.abs(pc - col) <= 1
      );
      if (touches) continue;

      usedCols.add(col);
      usedRegions.add(reg);
      chosen.push([row, col]);
      backtrack(row + 1);
      chosen.pop();
      usedRegions.delete(reg);
      usedCols.delete(col);
    }
  }

  backtrack(0);
  return solutions;
}

export const QUEENS_LEVELS: QueensLevel[] = [
  {
    id: 'queens-1',
    title: 'Gerbang Wilayah 5×5',
    difficulty: 'Dasar',
    size: 5,
    xp: 45,
    regions: [
      [3, 0, 0, 1, 1],
      [3, 2, 2, 1, 1],
      [3, 3, 2, 2, 1],
      [3, 3, 4, 4, 1],
      [4, 4, 4, 4, 1],
    ],
  },
  {
    id: 'queens-2',
    title: 'Simpul Tengah 5×5',
    difficulty: 'Dasar',
    size: 5,
    xp: 50,
    regions: [
      [0, 0, 0, 1, 2],
      [0, 1, 1, 1, 2],
      [3, 3, 3, 2, 2],
      [3, 3, 3, 3, 3],
      [3, 3, 4, 4, 4],
    ],
  },
  {
    id: 'queens-3',
    title: 'Labirin Warna 6×6',
    difficulty: 'Menengah',
    size: 6,
    xp: 65,
    regions: [
      [1, 1, 1, 0, 0, 2],
      [1, 1, 1, 0, 2, 2],
      [3, 3, 3, 3, 2, 3],
      [3, 3, 3, 3, 3, 3],
      [3, 3, 4, 4, 5, 5],
      [3, 3, 3, 3, 5, 5],
    ],
  },
  {
    id: 'queens-4',
    title: 'Benteng Diagonal 6×6',
    difficulty: 'Menengah',
    size: 6,
    xp: 75,
    regions: [
      [0, 0, 0, 0, 0, 5],
      [1, 0, 0, 0, 5, 5],
      [1, 2, 2, 3, 5, 5],
      [1, 4, 2, 3, 3, 5],
      [1, 4, 4, 5, 5, 5],
      [5, 5, 5, 5, 5, 5],
    ],
  },
  {
    id: 'queens-5',
    title: 'Mahkota Grandmaster 7×7',
    difficulty: 'Mahir',
    size: 7,
    xp: 95,
    regions: [
      [1, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 2, 0],
      [1, 1, 1, 1, 2, 2, 2],
      [4, 4, 1, 3, 3, 2, 2],
      [4, 4, 4, 4, 5, 5, 2],
      [6, 4, 4, 4, 5, 5, 2],
      [6, 4, 4, 4, 4, 5, 2],
    ],
  },
];
