import { describe, it, expect } from 'vitest';
import {
  GATE_LEVELS,
  checkGateLevelSolved,
  evalGate,
  type GateType,
} from './gates/gatesLogic';
import {
  evaluateGuess,
  generateSecret,
  MASTERMIND_CONFIGS,
} from './mastermind/mastermindLogic';
import {
  QUEENS_LEVELS,
  solveQueens,
  validateQueensBoard,
} from './queens/queensLogic';
import { MATRIX_PUZZLES } from './matrix/matrixLogic';

describe('Gerbang Sirkuit (Logic Gates)', () => {
  it('evaluates basic boolean gates accurately', () => {
    expect(evalGate('AND', true, false)).toBe(false);
    expect(evalGate('AND', true, true)).toBe(true);
    expect(evalGate('OR', false, true)).toBe(true);
    expect(evalGate('XOR', true, true)).toBe(false);
    expect(evalGate('XOR', true, false)).toBe(true);
    expect(evalGate('NAND', true, true)).toBe(false);
    expect(evalGate('NOR', false, false)).toBe(true);
    expect(evalGate('NOT', true)).toBe(false);
  });

  it('every level is unsolved initially and has at least one valid solution', () => {
    for (const level of GATE_LEVELS) {
      expect(checkGateLevelSolved(level, level.initialInputs, {})).toBe(false);

      if (level.mode === 'inputs') {
        const inputIds = level.nodes.filter((n) => n.type === 'INPUT').map((n) => n.id);
        let found = false;
        const combos = 1 << inputIds.length;
        for (let mask = 0; mask < combos; mask++) {
          const assignment: Record<string, boolean> = {};
          inputIds.forEach((id, idx) => {
            assignment[id] = Boolean((mask >> idx) & 1);
          });
          if (checkGateLevelSolved(level, assignment, {})) {
            found = true;
            break;
          }
        }
        expect(found, `No solution found for ${level.id}`).toBe(true);
      } else {
        const editable = level.nodes.filter((n) => n.editable);
        let found = false;
        function search(idx: number, acc: Record<string, GateType>) {
          if (found) return;
          if (idx === editable.length) {
            if (checkGateLevelSolved(level, level.initialInputs, acc)) {
              found = true;
            }
            return;
          }
          const node = editable[idx];
          for (const g of node.allowedGates ?? []) {
            search(idx + 1, { ...acc, [node.id]: g });
          }
        }
        search(0, {});
        expect(found, `No gate combination found for ${level.id}`).toBe(true);
      }
    }
  });
});

describe('Pemecah Kode (Mastermind)', () => {
  it('scores exact and misplaced tokens accurately including duplicates', () => {
    expect(evaluateGuess(['cyan', 'amber', 'emerald', 'rose'], ['cyan', 'amber', 'emerald', 'rose'])).toEqual({
      exact: 4,
      misplaced: 0,
    });
    expect(evaluateGuess(['cyan', 'amber', 'emerald', 'rose'], ['rose', 'emerald', 'amber', 'cyan'])).toEqual({
      exact: 0,
      misplaced: 4,
    });
    expect(evaluateGuess(['cyan', 'cyan', 'amber', 'rose'], ['cyan', 'amber', 'cyan', 'cyan'])).toEqual({
      exact: 1,
      misplaced: 2,
    });
  });

  it('generates secrets matching config length and uniqueness', () => {
    const uniqueSecret = generateSecret(MASTERMIND_CONFIGS.menengah);
    expect(uniqueSecret).toHaveLength(4);
    expect(new Set(uniqueSecret).size).toBe(4);

    const dupSecret = generateSecret(MASTERMIND_CONFIGS.ahli);
    expect(dupSecret).toHaveLength(4);
  });
});

describe('Ratu Grid (Queens)', () => {
  it.each(QUEENS_LEVELS)('level $id has a unique valid solution', (level) => {
    expect(level.regions.length).toBe(level.size);
    const solutions = solveQueens(level.regions, 5);
    expect(solutions.length, `Level ${level.id} has ${solutions.length} solutions`).toBe(1);

    const board = Array.from({ length: level.size }, () => Array<boolean>(level.size).fill(false));
    for (const [r, c] of solutions[0]) {
      board[r][c] = true;
    }
    const res = validateQueensBoard(level.regions, board);
    expect(res.valid).toBe(true);
    expect(res.complete).toBe(true);
  });
});

describe('Matriks & Pola', () => {
  it('has valid options and answer indices for all puzzles', () => {
    for (const p of MATRIX_PUZZLES) {
      expect(p.correctIndex).toBeGreaterThanOrEqual(0);
      expect(p.correctIndex).toBeLessThan(p.options.length);
      if (p.kind === 'visual-matrix') {
        expect(p.cells).toHaveLength(8);
      }
    }
  });
});
