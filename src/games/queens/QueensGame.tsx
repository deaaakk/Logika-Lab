import React, { useState, useMemo, useEffect } from 'react';
import { Crown, RotateCcw, CheckCircle2, Eye, Lightbulb, ArrowRight } from 'lucide-react';
import {
  QUEENS_LEVELS,
  REGION_COLORS,
  validateQueensBoard,
  solveQueens,
} from './queensLogic';
import { sound } from '../../utils/sound';

interface QueensGameProps {
  solvedIds: string[];
  onSolved: (levelId: string, xp: number) => void;
}

type CellMark = 'empty' | 'cross' | 'queen';

function createEmptyGrid(size: number): CellMark[][] {
  return Array.from({ length: size }, () => Array<CellMark>(size).fill('empty'));
}

export const QueensGame: React.FC<QueensGameProps> = ({ solvedIds, onSolved }) => {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = QUEENS_LEVELS[levelIdx];

  const [board, setBoard] = useState<CellMark[][]>(() => createEmptyGrid(level.size));
  const [showConflicts, setShowConflicts] = useState(true);
  const [completedInRun, setCompletedInRun] = useState(false);

  useEffect(() => {
    setBoard(createEmptyGrid(level.size));
    setCompletedInRun(false);
  }, [level]);

  const queensBool = useMemo(
    () => board.map((row) => row.map((cell) => cell === 'queen')),
    [board]
  );

  const validation = useMemo(
    () => validateQueensBoard(level.regions, queensBool),
    [level.regions, queensBool]
  );

  useEffect(() => {
    if (validation.complete && !completedInRun) {
      setCompletedInRun(true);
      sound.success();
      onSolved(level.id, level.xp);
    }
  }, [validation.complete, completedInRun, level.id, level.xp, onSolved]);

  const cycleCell = (r: number, c: number) => {
    setBoard((prev) => {
      const next = prev.map((row) => [...row]);
      const cur = next[r][c];
      const updated: CellMark = cur === 'empty' ? 'cross' : cur === 'cross' ? 'queen' : 'empty';
      next[r][c] = updated;
      if (updated === 'queen') sound.toggle(true);
      else sound.click();
      return next;
    });
  };

  const applyOneHint = () => {
    const solutions = solveQueens(level.regions, 1);
    if (solutions.length === 0) return;
    const sol = solutions[0];
    const missing = sol.find(([r, c]) => board[r][c] !== 'queen');
    if (!missing) return;
    const [hr, hc] = missing;
    sound.toggle(true);
    setBoard((prev) => {
      const next = prev.map((row) => [...row]);
      next[hr][hc] = 'queen';
      return next;
    });
  };

  const resetBoard = () => {
    sound.click();
    setBoard(createEmptyGrid(level.size));
    setCompletedInRun(false);
  };

  const cellSize = level.size >= 7 ? 48 : level.size === 6 ? 54 : 60;

  return (
    <div className="panel">
      <div className="game-header">
        <div>
          <span className="game-card-tag" style={{ color: 'var(--accent-emerald)' }}>
            Ratu Grid · {level.difficulty}
          </span>
          <h2 style={{ margin: '4px 0 6px', fontSize: '1.35rem' }}>{level.title}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Klik 1× untuk tanda silang (<span className="mono">×</span>), klik 2× untuk pasang Ratu (♛), klik 3× untuk hapus.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="btn-secondary"
            onClick={() => {
              sound.click();
              setShowConflicts((v) => !v);
            }}
          >
            <Eye size={16} />
            Konflik: {showConflicts ? 'Aktif' : 'Mati'}
          </button>
          <button className="btn-secondary" onClick={applyOneHint} disabled={validation.complete}>
            <Lightbulb size={16} />
            Buka 1 Ratu
          </button>
          <button className="btn-secondary" onClick={resetBoard}>
            <RotateCcw size={16} />
            Ulangi
          </button>
        </div>
      </div>

      <div className="level-pills">
        {QUEENS_LEVELS.map((lvl, idx) => {
          const solved = solvedIds.includes(lvl.id);
          return (
            <button
              key={lvl.id}
              className={`level-pill ${idx === levelIdx ? 'active' : ''} ${solved ? 'solved' : ''}`}
              onClick={() => {
                sound.click();
                setLevelIdx(idx);
              }}
            >
              {solved && <CheckCircle2 size={14} />}
              Level {idx + 1} ({lvl.size}×{lvl.size})
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 22,
          alignItems: 'start',
        }}
      >
        {/* Board */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: 18,
            background: 'rgba(9, 13, 22, 0.72)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 16,
            overflowX: 'auto',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${level.size}, ${cellSize}px)`,
              gap: 3,
              padding: 6,
              background: '#0f172a',
              borderRadius: 12,
              border: '2px solid var(--border-strong)',
            }}
          >
            {level.regions.map((row, r) =>
              row.map((regId, c) => {
                const cell = board[r][c];
                const isConflict = showConflicts && validation.conflicts.has(`${r},${c}`);
                const bg = REGION_COLORS[regId % REGION_COLORS.length];

                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => cycleCell(r, c)}
                    aria-label={`Baris ${r + 1} Kolom ${c + 1}`}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      borderRadius: 8,
                      background: isConflict ? 'rgba(244, 63, 94, 0.5)' : `${bg}40`,
                      border: `2px solid ${isConflict ? '#fb7185' : `${bg}aa`}`,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: cell === 'queen' ? '1.3rem' : '1rem',
                      fontWeight: 700,
                      color: isConflict ? '#ffe4e6' : '#f8fafc',
                      transition: 'transform 0.1s ease, background 0.15s ease',
                    }}
                  >
                    {cell === 'queen' ? (
                      <Crown size={22} color={isConflict ? '#ffe4e6' : '#fde047'} fill={isConflict ? '#fda4af' : '#facc15'} />
                    ) : cell === 'cross' ? (
                      <span style={{ opacity: 0.75, fontSize: '1rem' }}>×</span>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Rules & Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            className="banner-info"
            style={{
              background: !validation.valid
                ? 'rgba(244, 63, 94, 0.12)'
                : validation.complete
                ? 'rgba(16, 185, 129, 0.12)'
                : 'rgba(34, 211, 238, 0.08)',
              borderColor: !validation.valid
                ? 'rgba(244, 63, 94, 0.35)'
                : validation.complete
                ? 'rgba(16, 185, 129, 0.35)'
                : 'rgba(34, 211, 238, 0.22)',
              color: !validation.valid ? '#fecdd3' : validation.complete ? '#a7f3d0' : '#cffafe',
            }}
          >
            <strong>Status:</strong> {validation.message}
          </div>

          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 14,
              padding: 16,
              fontSize: '0.88rem',
              lineHeight: 1.65,
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
              Aturan Main Ratu Grid
            </div>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              <li>Setiap <strong>baris</strong> harus berisi tepat 1 Ratu.</li>
              <li>Setiap <strong>kolom</strong> harus berisi tepat 1 Ratu.</li>
              <li>Setiap <strong>wilayah warna</strong> harus berisi tepat 1 Ratu.</li>
              <li>Dua Ratu <strong>tidak boleh bersentuhan</strong> di petak sebelahnya, termasuk secara diagonal.</li>
            </ul>
          </div>
        </div>
      </div>

      {validation.complete && (
        <div className="banner-success">
          <div>
            <strong>Brilian! Papan {level.size}×{level.size} Tuntas! (+{level.xp} XP)</strong>
            <div style={{ fontSize: '0.84rem', color: '#a7f3d0' }}>
              Deduksi spasialmu berhasil menemukan satu-satunya konfigurasi yang valid.
            </div>
          </div>
          {levelIdx < QUEENS_LEVELS.length - 1 && (
            <button
              className="btn-primary"
              onClick={() => {
                sound.click();
                setLevelIdx((i) => i + 1);
              }}
            >
              Level Berikutnya
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
