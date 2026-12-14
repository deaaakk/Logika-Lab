import React, { useState } from 'react';
import {
  BrainCircuit,
  Cpu,
  KeyRound,
  Crown,
  Grid3X3,
  Flame,
  Trophy,
  Volume2,
  VolumeX,
  ArrowLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { useProgress } from './hooks/useProgress';
import { getRankForXp, type GameId } from './types/game';
import { GATE_LEVELS } from './games/gates/gatesLogic';
import { QUEENS_LEVELS } from './games/queens/queensLogic';
import { MATRIX_PUZZLES } from './games/matrix/matrixLogic';
import { GatesGame } from './games/gates/GatesGame';
import { MastermindGame } from './games/mastermind/MastermindGame';
import { QueensGame } from './games/queens/QueensGame';
import { MatrixGame } from './games/matrix/MatrixGame';
import { sound } from './utils/sound';

interface GameMeta {
  id: GameId;
  title: string;
  tag: string;
  desc: string;
  accent: string;
  icon: React.ReactNode;
}

const GAMES: GameMeta[] = [
  {
    id: 'gates',
    title: 'Gerbang Sirkuit',
    tag: 'Logika Boolean',
    desc: 'Rangkai sinyal digital dan pilih gerbang AND, OR, XOR, hingga NAND agar sesuai tabel kebenaran.',
    accent: '#22d3ee',
    icon: <Cpu size={24} color="#22d3ee" />,
  },
  {
    id: 'mastermind',
    title: 'Pemecah Kode',
    tag: 'Deduksi Eliminasi',
    desc: 'Bongkar kombinasi simbol rahasia melalui analisis petunjuk posisi dan eliminasi kemungkinan.',
    accent: '#f59e0b',
    icon: <KeyRound size={24} color="#f59e0b" />,
  },
  {
    id: 'queens',
    title: 'Ratu Grid',
    tag: 'Deduksi Spasial',
    desc: 'Tempatkan 1 Ratu di tiap baris, kolom, dan wilayah warna tanpa ada yang bersentuhan.',
    accent: '#10b981',
    icon: <Crown size={24} color="#10b981" />,
  },
  {
    id: 'matrix',
    title: 'Matriks & Pola',
    tag: 'Penalaran Abstrak',
    desc: 'Temukan aturan tersembunyi di balik matriks visual 3×3, deret bilangan, dan teka-teki logika.',
    accent: '#8b5cf6',
    icon: <Grid3X3 size={24} color="#8b5cf6" />,
  },
];

export function App() {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const {
    progress,
    toggleMute,
    markSolved,
    recordMastermindWin,
    resetStreak,
    resetAllProgress,
  } = useProgress();

  const rank = getRankForXp(progress.xp);
  const progressPct = rank.nextXp
    ? Math.min(100, Math.round(((progress.xp - rank.minXp) / (rank.nextXp - rank.minXp)) * 100))
    : 100;

  const getGameStatsText = (id: GameId) => {
    switch (id) {
      case 'gates':
        return `${progress.solvedGates.length}/${GATE_LEVELS.length} level selesai`;
      case 'queens':
        return `${progress.solvedQueens.length}/${QUEENS_LEVELS.length} papan selesai`;
      case 'matrix':
        return `${progress.solvedMatrix.length}/${MATRIX_PUZZLES.length} soal selesai`;
      case 'mastermind':
        return `${progress.mastermindWins} kali menang`;
    }
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-inner">
          <button
            className="brand-btn"
            onClick={() => {
              sound.click();
              setActiveGame(null);
            }}
          >
            <div className="brand-logo">
              <BrainCircuit size={22} />
            </div>
            <div>
              <div className="brand-title">Logika Lab</div>
              <div className="brand-sub">Arena Asah Otak & Deduksi</div>
            </div>
          </button>

          <div className="nav-stats">
            <div className="stat-pill" title="Total Poin Pengalaman">
              <Trophy size={15} color="#f59e0b" />
              <span className="mono">{progress.xp} XP</span>
            </div>
            <div className="stat-pill" title="Rangkaian kemenangan beruntun">
              <Flame size={15} color="#fb7185" />
              <span className="mono">{progress.streak} Beruntun</span>
            </div>
            <button
              className="icon-btn"
              onClick={toggleMute}
              title={progress.muted ? 'Nyalakan suara' : 'Matikan suara'}
            >
              {progress.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeGame === null ? (
          <>
            <section className="hero-banner">
              <div>
                <div className="hero-badge">4 Mode Latihan Kognitif</div>
                <h1 className="hero-title">Asah Logika & Tajamkan Deduksimu</h1>
                <p className="hero-desc">
                  Latih cara berpikir sistematis melalui empat mini-game interaktif: sirkuit Boolean,
                  pemecahan kode deduktif, penempatan Ratu berbasis batasan, hingga penalaran pola abstrak.
                </p>
              </div>

              <div className="rank-card">
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Peringkat Saat Ini
                </div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: rank.color, marginTop: 4 }}>
                  {rank.title}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {rank.nextXp
                    ? `${progress.xp} / ${rank.nextXp} XP menuju peringkat berikutnya`
                    : `${progress.xp} XP — Peringkat Tertinggi!`}
                </div>
                <div className="rank-bar-track">
                  <div className="rank-bar-fill" style={{ width: `${progressPct}%` }} />
                </div>
              </div>
            </section>

            <section className="games-grid">
              {GAMES.map((g) => (
                <button
                  key={g.id}
                  className="game-card"
                  onClick={() => {
                    sound.click();
                    setActiveGame(g.id);
                  }}
                >
                  <div>
                    <div
                      className="game-card-icon"
                      style={{
                        background: `${g.accent}1a`,
                        border: `1px solid ${g.accent}44`,
                      }}
                    >
                      {g.icon}
                    </div>
                    <div style={{ marginTop: 16 }}>
                      <span className="game-card-tag" style={{ color: g.accent }}>
                        {g.tag}
                      </span>
                      <h2 className="game-card-title">{g.title}</h2>
                      <p className="game-card-desc">{g.desc}</p>
                    </div>
                  </div>

                  <div className="game-card-footer">
                    <span className="mono">{getGameStatsText(g.id)}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: g.accent, fontWeight: 700 }}>
                      Mainkan <ChevronRight size={16} />
                    </span>
                  </div>
                </button>
              ))}
            </section>

            <div style={{ marginTop: 28, display: 'flex', justifyContent: 'flex-end' }}>
              {!confirmReset ? (
                <button className="icon-btn" onClick={() => setConfirmReset(true)}>
                  <RotateCcw size={14} />
                  Reset Progres
                </button>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Hapus semua XP & level selesai?
                  </span>
                  <button
                    className="btn-secondary"
                    style={{ borderColor: 'rgba(244,63,94,0.5)', color: '#fda4af' }}
                    onClick={() => {
                      resetAllProgress();
                      setConfirmReset(false);
                    }}
                  >
                    Ya, Reset
                  </button>
                  <button className="btn-secondary" onClick={() => setConfirmReset(false)}>
                    Batal
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
                marginBottom: 18,
              }}
            >
              <button
                className="btn-secondary"
                onClick={() => {
                  sound.click();
                  setActiveGame(null);
                }}
              >
                <ArrowLeft size={16} />
                Kembali ke Beranda
              </button>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {GAMES.map((g) => (
                  <button
                    key={g.id}
                    className={`level-pill ${activeGame === g.id ? 'active' : ''}`}
                    onClick={() => {
                      sound.click();
                      setActiveGame(g.id);
                    }}
                  >
                    {g.title}
                  </button>
                ))}
              </div>
            </div>

            {activeGame === 'gates' && (
              <GatesGame
                solvedIds={progress.solvedGates}
                onSolved={(id, xp) => markSolved('gates', id, xp)}
              />
            )}
            {activeGame === 'mastermind' && (
              <MastermindGame
                bestAttempts={progress.mastermindBestAttempts}
                onWin={recordMastermindWin}
                onLose={resetStreak}
              />
            )}
            {activeGame === 'queens' && (
              <QueensGame
                solvedIds={progress.solvedQueens}
                onSolved={(id, xp) => markSolved('queens', id, xp)}
              />
            )}
            {activeGame === 'matrix' && (
              <MatrixGame
                solvedIds={progress.solvedMatrix}
                onSolved={(id, xp) => markSolved('matrix', id, xp)}
                onWrong={resetStreak}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
