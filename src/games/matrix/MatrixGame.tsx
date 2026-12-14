import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { MATRIX_PUZZLES, type MatrixCell } from './matrixLogic';
import { sound } from '../../utils/sound';

interface MatrixGameProps {
  solvedIds: string[];
  onSolved: (levelId: string, xp: number) => void;
  onWrong: () => void;
}

const ShapeCellView: React.FC<{ cell: MatrixCell; uid: string; size?: number }> = ({
  cell,
  uid,
  size = 76,
}) => {
  const patternId = `stripe-${uid}`;
  const fillVal =
    cell.fill === 'solid'
      ? cell.color
      : cell.fill === 'outline'
      ? 'transparent'
      : `url(#${patternId})`;

  const positions =
    cell.count === 1
      ? [[50, 50]]
      : cell.count === 2
      ? [
          [32, 50],
          [68, 50],
        ]
      : [
          [50, 29],
          [31, 66],
          [69, 66],
        ];

  const r = cell.count === 1 ? 23 : 14;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <pattern
          id={patternId}
          width="8"
          height="8"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="8" stroke={cell.color} strokeWidth="4" />
        </pattern>
      </defs>
      {positions.map(([cx, cy], idx) => {
        const rot = cell.rotation ?? 0;
        const transform = `rotate(${rot} ${cx} ${cy})`;
        if (cell.shape === 'circle') {
          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={r}
              fill={fillVal}
              stroke={cell.color}
              strokeWidth={3.5}
            />
          );
        }
        if (cell.shape === 'square') {
          return (
            <rect
              key={idx}
              x={cx - r}
              y={cy - r}
              width={r * 2}
              height={r * 2}
              rx={4}
              fill={fillVal}
              stroke={cell.color}
              strokeWidth={3.5}
              transform={transform}
            />
          );
        }
        if (cell.shape === 'diamond') {
          const pts = `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
          return (
            <polygon
              key={idx}
              points={pts}
              fill={fillVal}
              stroke={cell.color}
              strokeWidth={3.5}
              transform={transform}
            />
          );
        }
        // triangle
        const pts = `${cx},${cy - r} ${cx + r * 0.95},${cy + r * 0.85} ${cx - r * 0.95},${cy + r * 0.85}`;
        return (
          <polygon
            key={idx}
            points={pts}
            fill={fillVal}
            stroke={cell.color}
            strokeWidth={3.5}
            strokeLinejoin="round"
            transform={transform}
          />
        );
      })}
    </svg>
  );
};

export const MatrixGame: React.FC<MatrixGameProps> = ({ solvedIds, onSolved, onWrong }) => {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = MATRIX_PUZZLES[puzzleIdx];

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelectedIdx(null);
    setSubmitted(false);
  }, [puzzle.id]);

  const isCorrect = submitted && selectedIdx === puzzle.correctIndex;

  const chooseOption = (idx: number) => {
    if (isCorrect) return;
    setSelectedIdx(idx);
    setSubmitted(true);
    if (idx === puzzle.correctIndex) {
      sound.success();
      onSolved(puzzle.id, puzzle.xp);
    } else {
      sound.error();
      onWrong();
    }
  };

  const resetPuzzle = () => {
    sound.click();
    setSelectedIdx(null);
    setSubmitted(false);
  };

  return (
    <div className="panel">
      <div className="game-header">
        <div>
          <span className="game-card-tag" style={{ color: 'var(--accent-violet)' }}>
            Matriks & Pola · {puzzle.difficulty}
          </span>
          <h2 style={{ margin: '4px 0 6px', fontSize: '1.35rem' }}>{puzzle.title}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            {puzzle.prompt}
          </p>
        </div>
        <button className="btn-secondary" onClick={resetPuzzle}>
          <RotateCcw size={16} />
          Ulangi
        </button>
      </div>

      <div className="level-pills">
        {MATRIX_PUZZLES.map((p, idx) => {
          const solved = solvedIds.includes(p.id);
          return (
            <button
              key={p.id}
              className={`level-pill ${idx === puzzleIdx ? 'active' : ''} ${solved ? 'solved' : ''}`}
              onClick={() => {
                sound.click();
                setPuzzleIdx(idx);
              }}
            >
              {solved && <CheckCircle2 size={14} />}
              Soal {idx + 1}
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
        {/* Puzzle display */}
        <div
          style={{
            background: 'rgba(9, 13, 22, 0.72)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {puzzle.kind === 'visual-matrix' ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 86px)',
                gap: 10,
              }}
            >
              {puzzle.cells.map((cell, i) => (
                <div
                  key={i}
                  style={{
                    width: 86,
                    height: 86,
                    borderRadius: 12,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <ShapeCellView cell={cell} uid={`${puzzle.id}-c${i}`} />
                </div>
              ))}
              <div
                style={{
                  width: 86,
                  height: 86,
                  borderRadius: 12,
                  background: 'rgba(139, 92, 246, 0.14)',
                  border: '2px dashed rgba(139, 92, 246, 0.6)',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '1.6rem',
                  fontWeight: 800,
                  color: '#c4b5fd',
                }}
              >
                {isCorrect ? (
                  <ShapeCellView
                    cell={puzzle.options[puzzle.correctIndex]}
                    uid={`${puzzle.id}-ans`}
                  />
                ) : (
                  '?'
                )}
              </div>
            </div>
          ) : (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {puzzle.clues.map((clue, idx) => (
                <div
                  key={idx}
                  className={puzzle.clues.length === 1 ? 'mono' : undefined}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 12,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: puzzle.clues.length === 1 ? '1.15rem' : '0.94rem',
                    fontWeight: puzzle.clues.length === 1 ? 700 : 500,
                    textAlign: puzzle.clues.length === 1 ? 'center' : 'left',
                    lineHeight: 1.55,
                  }}
                >
                  {clue}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>Pilih Jawaban yang Tepat:</div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: puzzle.kind === 'visual-matrix' ? 'repeat(2, 1fr)' : '1fr',
              gap: 10,
            }}
          >
            {puzzle.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const rightOpt = submitted && isSelected && idx === puzzle.correctIndex;
              const wrongOpt = submitted && isSelected && idx !== puzzle.correctIndex;
              const label = String.fromCharCode(65 + idx);

              return (
                <button
                  key={idx}
                  onClick={() => chooseOption(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: puzzle.kind === 'visual-matrix' ? 'center' : 'flex-start',
                    gap: 12,
                    padding: puzzle.kind === 'visual-matrix' ? '12px' : '13px 16px',
                    borderRadius: 14,
                    background: rightOpt
                      ? 'rgba(16, 185, 129, 0.16)'
                      : wrongOpt
                      ? 'rgba(244, 63, 94, 0.16)'
                      : 'var(--bg-surface)',
                    border: `2px solid ${
                      rightOpt
                        ? '#10b981'
                        : wrongOpt
                        ? '#f43f5e'
                        : isSelected
                        ? 'var(--accent-violet)'
                        : 'var(--border-subtle)'
                    }`,
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span
                    className="mono"
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 7,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '0.8rem',
                      background: 'var(--bg-elevated)',
                      color: 'var(--text-secondary)',
                      flexShrink: 0,
                    }}
                  >
                    {label}
                  </span>
                  {puzzle.kind === 'visual-matrix' ? (
                    <ShapeCellView cell={opt as MatrixCell} uid={`${puzzle.id}-opt${idx}`} size={66} />
                  ) : (
                    <span>{opt as string}</span>
                  )}
                </button>
              );
            })}
          </div>

          {submitted && !isCorrect && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                background: 'rgba(244, 63, 94, 0.12)',
                border: '1px solid rgba(244, 63, 94, 0.35)',
                color: '#fecdd3',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.88rem',
              }}
            >
              <XCircle size={18} />
              Belum tepat. Periksa kembali hubungan antar baris, kolom, atau syarat logikanya!
            </div>
          )}

          {isCorrect && (
            <div className="banner-success" style={{ marginTop: 4 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={18} color="#34d399" />
                  <strong>Benar! (+{puzzle.xp} XP)</strong>
                </div>
                <div style={{ fontSize: '0.86rem', color: '#d1fae5', lineHeight: 1.55 }}>
                  <strong>Penjelasan:</strong> {puzzle.explanation}
                </div>
              </div>
              {puzzleIdx < MATRIX_PUZZLES.length - 1 && (
                <button
                  className="btn-primary"
                  onClick={() => {
                    sound.click();
                    setPuzzleIdx((i) => i + 1);
                  }}
                >
                  Soal Berikutnya
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
