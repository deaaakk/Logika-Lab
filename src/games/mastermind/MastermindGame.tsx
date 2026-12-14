import React, { useState, useCallback } from 'react';
import { RotateCcw, Delete, Send, ShieldCheck, ShieldAlert, EyeOff } from 'lucide-react';
import {
  TOKEN_PALETTE,
  MASTERMIND_CONFIGS,
  evaluateGuess,
  generateSecret,
  type DifficultyKey,
  type GuessEvaluation,
} from './mastermindLogic';
import { sound } from '../../utils/sound';

interface MastermindGameProps {
  bestAttempts: Record<string, number>;
  onWin: (difficulty: string, attempts: number, xp: number) => void;
  onLose: () => void;
}

interface GuessRecord {
  guess: string[];
  eval: GuessEvaluation;
}

export const MastermindGame: React.FC<MastermindGameProps> = ({
  bestAttempts,
  onWin,
  onLose,
}) => {
  const [difficulty, setDifficulty] = useState<DifficultyKey>('pemula');
  const config = MASTERMIND_CONFIGS[difficulty];

  const [secret, setSecret] = useState<string[]>(() => generateSecret(MASTERMIND_CONFIGS.pemula));
  const [history, setHistory] = useState<GuessRecord[]>([]);
  const [currentGuess, setCurrentGuess] = useState<(string | null)[]>(() =>
    Array(MASTERMIND_CONFIGS.pemula.slots).fill(null)
  );
  const [eliminatedColors, setEliminatedColors] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const startNewGame = useCallback((diff: DifficultyKey) => {
    const cfg = MASTERMIND_CONFIGS[diff];
    setDifficulty(diff);
    setSecret(generateSecret(cfg));
    setHistory([]);
    setCurrentGuess(Array(cfg.slots).fill(null));
    setEliminatedColors(new Set());
    setStatus('playing');
  }, []);

  const palette = TOKEN_PALETTE.slice(0, config.colorCount);
  const tokenMap = new Map(TOKEN_PALETTE.map((t) => [t.id, t]));

  const addToken = (tokenId: string) => {
    if (status !== 'playing') return;
    if (!config.allowDuplicates && currentGuess.includes(tokenId)) {
      sound.error();
      return;
    }
    const emptyIdx = currentGuess.findIndex((x) => x === null);
    if (emptyIdx === -1) return;
    sound.click();
    const next = [...currentGuess];
    next[emptyIdx] = tokenId;
    setCurrentGuess(next);
  };

  const clearSlot = (idx: number) => {
    if (status !== 'playing') return;
    if (currentGuess[idx] === null) return;
    sound.click();
    const next = [...currentGuess];
    next[idx] = null;
    setCurrentGuess(next);
  };

  const toggleEliminate = (tokenId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    sound.click();
    setEliminatedColors((prev) => {
      const next = new Set(prev);
      if (next.has(tokenId)) next.delete(tokenId);
      else next.add(tokenId);
      return next;
    });
  };

  const submitGuess = () => {
    if (status !== 'playing') return;
    if (currentGuess.some((x) => x === null)) return;

    const cleanGuess = currentGuess as string[];
    const evaluation = evaluateGuess(secret, cleanGuess);
    const nextHistory = [...history, { guess: cleanGuess, eval: evaluation }];
    setHistory(nextHistory);
    setCurrentGuess(Array(config.slots).fill(null));

    if (evaluation.exact === config.slots) {
      setStatus('won');
      sound.success();
      onWin(difficulty, nextHistory.length, config.xp);
    } else if (nextHistory.length >= config.maxAttempts) {
      setStatus('lost');
      sound.error();
      onLose();
    } else {
      sound.toggle(evaluation.exact > 0);
    }
  };

  return (
    <div className="panel">
      <div className="game-header">
        <div>
          <span className="game-card-tag" style={{ color: 'var(--accent-amber)' }}>
            Pemecah Kode · Deduksi Eliminasi
          </span>
          <h2 style={{ margin: '4px 0 6px', fontSize: '1.35rem' }}>Tebak Kombinasi Rahasia</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Gunakan petunjuk di setiap percobaan: <strong style={{ color: '#34d399' }}>Hijau</strong> = warna & posisi tepat,{' '}
            <strong style={{ color: '#fbbf24' }}>Kuning</strong> = warna benar tapi posisi salah.
          </p>
        </div>
        <button
          className="btn-secondary"
          onClick={() => {
            sound.click();
            startNewGame(difficulty);
          }}
        >
          <RotateCcw size={16} />
          Kode Baru
        </button>
      </div>

      {/* Difficulty tabs */}
      <div className="level-pills">
        {(Object.keys(MASTERMIND_CONFIGS) as DifficultyKey[]).map((key) => {
          const cfg = MASTERMIND_CONFIGS[key];
          const best = bestAttempts[key];
          return (
            <button
              key={key}
              className={`level-pill ${difficulty === key ? 'active' : ''}`}
              onClick={() => {
                sound.click();
                startNewGame(key);
              }}
            >
              {cfg.label}
              {best !== undefined && (
                <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)' }}>
                  (Rekor: {best})
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20 }}>
        {/* Left: Attempt Board */}
        <div
          style={{
            background: 'rgba(9, 13, 22, 0.65)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 16,
            padding: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            <span>Riwayat Tebakan</span>
            <span className="mono">
              Percobaan: {history.length} / {config.maxAttempts}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Array.from({ length: config.maxAttempts }).map((_, rowIdx) => {
              const record = history[rowIdx];
              const isCurrent = rowIdx === history.length && status === 'playing';

              return (
                <div
                  key={rowIdx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 12,
                    background: isCurrent ? 'rgba(34, 211, 238, 0.08)' : 'var(--bg-surface)',
                    border: `1px solid ${isCurrent ? 'rgba(34, 211, 238, 0.35)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', width: 24 }}>
                    #{rowIdx + 1}
                  </span>

                  {/* Token slots */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    {Array.from({ length: config.slots }).map((__, slotIdx) => {
                      const tokenId = record ? record.guess[slotIdx] : isCurrent ? currentGuess[slotIdx] : null;
                      const token = tokenId ? tokenMap.get(tokenId) : null;
                      return (
                        <button
                          key={slotIdx}
                          disabled={!isCurrent || !token}
                          onClick={() => isCurrent && clearSlot(slotIdx)}
                          title={isCurrent && token ? 'Klik untuk hapus' : undefined}
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 10,
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: '1.05rem',
                            fontWeight: 700,
                            background: token ? `${token.hex}24` : 'rgba(15, 23, 42, 0.7)',
                            border: `2px solid ${token ? token.hex : 'rgba(148, 163, 184, 0.18)'}`,
                            color: token ? token.hex : 'var(--text-muted)',
                            cursor: isCurrent && token ? 'pointer' : 'default',
                          }}
                        >
                          {token ? token.symbol : ''}
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback pegs */}
                  <div style={{ display: 'flex', gap: 5, minWidth: 68, justifyContent: 'flex-end' }}>
                    {record ? (
                      <>
                        {Array.from({ length: record.eval.exact }).map((_, i) => (
                          <span
                            key={`e-${i}`}
                            title="Tepat warna & posisi"
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              background: '#10b981',
                              boxShadow: '0 0 8px rgba(16,185,129,0.5)',
                            }}
                          />
                        ))}
                        {Array.from({ length: record.eval.misplaced }).map((_, i) => (
                          <span
                            key={`m-${i}`}
                            title="Benar warna, salah posisi"
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              background: '#f59e0b',
                            }}
                          />
                        ))}
                        {Array.from({ length: config.slots - record.eval.exact - record.eval.misplaced }).map((_, i) => (
                          <span
                            key={`x-${i}`}
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              background: 'rgba(148,163,184,0.16)',
                            }}
                          />
                        ))}
                      </>
                    ) : (
                      <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        —
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Palette + Notes + Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 16,
              padding: 16,
            }}
          >
            <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 6 }}>
              Pilih Simbol Logika
            </div>
            <p style={{ margin: '0 0 14px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Klik simbol untuk mengisi baris aktif. Klik ikon mata kecil untuk mencoret warna yang sudah pasti tidak ada (catatan pribadi).
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {palette.map((tok) => {
                const isEliminated = eliminatedColors.has(tok.id);
                const alreadyUsed = !config.allowDuplicates && currentGuess.includes(tok.id);
                return (
                  <div
                    key={tok.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: 12,
                      background: 'var(--bg-elevated)',
                      border: `1px solid ${isEliminated ? 'rgba(148,163,184,0.1)' : `${tok.hex}55`}`,
                      opacity: isEliminated ? 0.45 : 1,
                    }}
                  >
                    <button
                      disabled={status !== 'playing' || alreadyUsed}
                      onClick={() => addToken(tok.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        flex: 1,
                        textAlign: 'left',
                        fontWeight: 700,
                        fontSize: '0.88rem',
                      }}
                    >
                      <span
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          display: 'grid',
                          placeItems: 'center',
                          background: `${tok.hex}24`,
                          color: tok.hex,
                          border: `1px solid ${tok.hex}`,
                        }}
                      >
                        {tok.symbol}
                      </span>
                      <span style={{ textDecoration: isEliminated ? 'line-through' : 'none' }}>
                        {tok.name}
                      </span>
                    </button>

                    <button
                      onClick={(e) => toggleEliminate(tok.id, e)}
                      title={isEliminated ? 'Batal coret' : 'Coret dari kandidat'}
                      style={{
                        padding: 6,
                        borderRadius: 8,
                        color: isEliminated ? 'var(--accent-rose)' : 'var(--text-muted)',
                      }}
                    >
                      <EyeOff size={15} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button
                className="btn-secondary"
                disabled={status !== 'playing' || currentGuess.every((x) => x === null)}
                onClick={() => {
                  sound.click();
                  setCurrentGuess(Array(config.slots).fill(null));
                }}
              >
                <Delete size={16} />
                Bersihkan
              </button>
              <button
                className="btn-primary"
                style={{ flex: 1 }}
                disabled={status !== 'playing' || currentGuess.some((x) => x === null)}
                onClick={submitGuess}
              >
                <Send size={16} />
                Kirim Tebakan
              </button>
            </div>
          </div>

          {status === 'won' && (
            <div className="banner-success">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ShieldCheck size={22} color="#34d399" />
                <div>
                  <strong>Kode Terpecahkan! (+{config.xp} XP)</strong>
                  <div style={{ fontSize: '0.84rem', color: '#a7f3d0' }}>
                    Berhasil dalam {history.length} percobaan.
                  </div>
                </div>
              </div>
              <button className="btn-primary" onClick={() => startNewGame(difficulty)}>
                Main Lagi
              </button>
            </div>
          )}

          {status === 'lost' && (
            <div
              style={{
                padding: 16,
                borderRadius: 12,
                background: 'rgba(244, 63, 94, 0.12)',
                border: '1px solid rgba(244, 63, 94, 0.35)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <ShieldAlert size={20} color="#fb7185" />
                <strong>Kesempatan Habis!</strong>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                Kombinasi rahasianya adalah:
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                {secret.map((id, i) => {
                  const t = tokenMap.get(id)!;
                  return (
                    <span
                      key={i}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        background: `${t.hex}24`,
                        border: `1px solid ${t.hex}`,
                        color: t.hex,
                        fontWeight: 700,
                        fontSize: '0.85rem',
                      }}
                    >
                      {t.symbol} {t.name}
                    </span>
                  );
                })}
              </div>
              <button className="btn-primary" onClick={() => startNewGame(difficulty)}>
                Coba Kode Baru
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
