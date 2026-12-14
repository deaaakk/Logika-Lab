import React, { useState, useMemo, useEffect } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Zap, ArrowRight } from 'lucide-react';
import {
  GATE_LEVELS,
  evaluateCircuit,
  checkGateLevelSolved,
  type GateType,
  type CircuitNode,
} from './gatesLogic';
import { sound } from '../../utils/sound';

interface GatesGameProps {
  solvedIds: string[];
  onSolved: (levelId: string, xp: number) => void;
}

const GATE_DESCRIPTIONS: Record<GateType, string> = {
  AND: '1 jika semua input 1',
  OR: '1 jika minimal satu input 1',
  XOR: '1 jika kedua input berbeda',
  NAND: 'Kebalikan AND (0 hanya jika semua 1)',
  NOR: 'Kebalikan OR (1 hanya jika semua 0)',
  NOT: 'Membalik nilai input (0↔1)',
};

export const GatesGame: React.FC<GatesGameProps> = ({ solvedIds, onSolved }) => {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = GATE_LEVELS[levelIdx];

  const [inputValues, setInputValues] = useState<Record<string, boolean>>(level.initialInputs);
  const [gateOverrides, setGateOverrides] = useState<Record<string, GateType>>({});
  const [showHint, setShowHint] = useState(false);
  const [completedInRun, setCompletedInRun] = useState(false);

  useEffect(() => {
    setInputValues({ ...level.initialInputs });
    setGateOverrides({});
    setShowHint(false);
    setCompletedInRun(false);
  }, [level]);

  const nodeValues = useMemo(
    () => evaluateCircuit(level.nodes, inputValues, gateOverrides),
    [level, inputValues, gateOverrides]
  );

  const isSolved = useMemo(
    () => checkGateLevelSolved(level, inputValues, gateOverrides),
    [level, inputValues, gateOverrides]
  );

  useEffect(() => {
    if (isSolved && !completedInRun) {
      setCompletedInRun(true);
      sound.success();
      onSolved(level.id, level.xp);
    }
  }, [isSolved, completedInRun, level.id, level.xp, onSolved]);

  const toggleInput = (id: string) => {
    setInputValues((prev) => {
      const nextVal = !prev[id];
      sound.toggle(nextVal);
      return { ...prev, [id]: nextVal };
    });
  };

  const selectGate = (nodeId: string, gate: GateType) => {
    sound.click();
    setGateOverrides((prev) => ({ ...prev, [nodeId]: gate }));
  };

  const resetLevel = () => {
    sound.click();
    setInputValues({ ...level.initialInputs });
    setGateOverrides({});
    setCompletedInRun(false);
  };

  const maxCol = Math.max(...level.nodes.map((n) => n.col));
  const svgWidth = (maxCol + 1) * 200 + 130;
  const svgHeight = 300;

  const getPos = (node: CircuitNode) => ({
    x: 78 + node.col * 200,
    y: 55 + node.row * 95,
  });

  const nodeMap = new Map(level.nodes.map((n) => [n.id, n]));
  const outputNode = nodeMap.get(level.outputNodeId);
  const outputPos = outputNode ? getPos(outputNode) : { x: svgWidth - 90, y: 150 };
  const lampPos = { x: outputPos.x + 145, y: outputPos.y };
  const outputValue = Boolean(nodeValues[level.outputNodeId]);

  const editableNodes = level.nodes.filter((n) => n.editable);

  return (
    <div className="panel">
      <div className="game-header">
        <div>
          <span className="game-card-tag" style={{ color: 'var(--accent-cyan)' }}>
            Gerbang Sirkuit · {level.difficulty}
          </span>
          <h2 style={{ margin: '4px 0 6px', fontSize: '1.35rem' }}>{level.title}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            {level.description}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn-secondary"
            onClick={() => {
              sound.click();
              setShowHint((v) => !v);
            }}
          >
            <HelpCircle size={16} />
            Petunjuk
          </button>
          <button className="btn-secondary" onClick={resetLevel}>
            <RotateCcw size={16} />
            Ulangi
          </button>
        </div>
      </div>

      <div className="level-pills">
        {GATE_LEVELS.map((lvl, idx) => {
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
              Level {idx + 1}
            </button>
          );
        })}
      </div>

      {showHint && (
        <div className="banner-info" style={{ marginBottom: 16 }}>
          <strong>Petunjuk:</strong> {level.hint}
        </div>
      )}

      {/* Circuit Board SVG */}
      <div
        style={{
          background: 'rgba(9, 13, 22, 0.72)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 16,
          padding: 14,
          overflowX: 'auto',
        }}
      >
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', minWidth: 580, height: 'auto', display: 'block' }}
        >
          {/* Wires */}
          {level.nodes.map((node) => {
            const target = getPos(node);
            return node.inputs.map((srcId, i) => {
              const srcNode = nodeMap.get(srcId);
              if (!srcNode) return null;
              const src = getPos(srcNode);
              const active = Boolean(nodeValues[srcId]);
              const yOffset = node.inputs.length === 2 ? (i === 0 ? -13 : 13) : 0;
              const startX = src.x + 48;
              const startY = src.y;
              const endX = target.x - 48;
              const endY = target.y + yOffset;
              const midX = (startX + endX) / 2;

              return (
                <path
                  key={`${srcId}->${node.id}-${i}`}
                  d={`M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`}
                  fill="none"
                  stroke={active ? '#22d3ee' : '#334155'}
                  strokeWidth={active ? 3.5 : 2.5}
                  strokeLinecap="round"
                  style={{ transition: 'stroke 0.2s ease' }}
                />
              );
            });
          })}

          {/* Output wire to lamp */}
          <line
            x1={outputPos.x + 48}
            y1={outputPos.y}
            x2={lampPos.x - 28}
            y2={lampPos.y}
            stroke={outputValue ? '#10b981' : '#334155'}
            strokeWidth={outputValue ? 4 : 2.5}
          />

          {/* Nodes */}
          {level.nodes.map((node) => {
            const { x, y } = getPos(node);
            const active = Boolean(nodeValues[node.id]);

            if (node.type === 'INPUT') {
              return (
                <g
                  key={node.id}
                  onClick={() => toggleInput(node.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={x - 48}
                    y={y - 24}
                    width={96}
                    height={48}
                    rx={12}
                    fill={active ? 'rgba(34, 211, 238, 0.18)' : '#111827'}
                    stroke={active ? '#22d3ee' : '#475569'}
                    strokeWidth={2}
                  />
                  <text
                    x={x - 14}
                    y={y + 5}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {node.label ?? node.id}
                  </text>
                  <rect
                    x={x + 12}
                    y={y - 13}
                    width={26}
                    height={26}
                    rx={7}
                    fill={active ? '#22d3ee' : '#1e293b'}
                  />
                  <text
                    x={x + 25}
                    y={y + 5}
                    textAnchor="middle"
                    fill={active ? '#090d16' : '#94a3b8'}
                    fontSize="13"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {active ? '1' : '0'}
                  </text>
                </g>
              );
            }

            const chosenGate = node.editable ? gateOverrides[node.id] : node.type;
            const isMissing = node.editable && !chosenGate;

            return (
              <g key={node.id}>
                <rect
                  x={x - 48}
                  y={y - 26}
                  width={96}
                  height={52}
                  rx={12}
                  fill={
                    isMissing
                      ? 'rgba(245, 158, 11, 0.12)'
                      : active
                      ? 'rgba(34, 211, 238, 0.16)'
                      : '#182235'
                  }
                  stroke={
                    isMissing ? '#f59e0b' : node.editable ? '#8b5cf6' : active ? '#22d3ee' : '#475569'
                  }
                  strokeWidth={node.editable ? 2.5 : 2}
                  strokeDasharray={isMissing ? '6 4' : undefined}
                />
                <text
                  x={x}
                  y={y - 4}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.id}
                </text>
                <text
                  x={x}
                  y={y + 15}
                  textAnchor="middle"
                  fill={isMissing ? '#fbbf24' : '#f8fafc'}
                  fontSize="15"
                  fontWeight="800"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {chosenGate ?? '? PILIH'}
                </text>
              </g>
            );
          })}

          {/* Output Lamp */}
          <g>
            <circle
              cx={lampPos.x}
              cy={lampPos.y}
              r={28}
              fill={outputValue ? 'rgba(16, 185, 129, 0.22)' : '#111827'}
              stroke={outputValue ? '#10b981' : '#475569'}
              strokeWidth={2.5}
            />
            <text
              x={lampPos.x}
              y={lampPos.y - 3}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9"
              fontWeight="700"
            >
              OUT
            </text>
            <text
              x={lampPos.x}
              y={lampPos.y + 14}
              textAnchor="middle"
              fill={outputValue ? '#34d399' : '#94a3b8'}
              fontSize="15"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {outputValue ? '1' : '0'}
            </text>
          </g>
        </svg>
      </div>

      {/* Editable gate selectors (for mode === 'gates') */}
      {editableNodes.length > 0 && (
        <div
          style={{
            marginTop: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 12,
          }}
        >
          {editableNodes.map((node) => {
            const current = gateOverrides[node.id];
            return (
              <div
                key={node.id}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: 10 }}>
                  Pilih Gerbang untuk <span className="mono" style={{ color: 'var(--accent-violet)' }}>{node.id}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(node.allowedGates ?? ['AND', 'OR', 'XOR', 'NAND']).map((g) => (
                    <button
                      key={g}
                      onClick={() => selectGate(node.id, g)}
                      className="mono"
                      style={{
                        padding: '7px 12px',
                        borderRadius: 8,
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        background: current === g ? 'rgba(139, 92, 246, 0.25)' : 'var(--bg-elevated)',
                        border: `1px solid ${current === g ? '#8b5cf6' : 'var(--border-subtle)'}`,
                        color: current === g ? '#ddd6fe' : 'var(--text-secondary)',
                      }}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Truth table for 'gates' levels */}
      {level.mode === 'gates' && level.truthTable && (
        <div
          style={{
            marginTop: 16,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 12,
            padding: 16,
          }}
        >
          <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: 10 }}>
            Tabel Kebenaran Target (Klik sakelar di atas untuk menguji langsung)
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                  {Object.keys(level.truthTable[0].inputs).map((k) => (
                    <th key={k} style={{ padding: '8px 10px', textAlign: 'center' }} className="mono">
                      {k}
                    </th>
                  ))}
                  <th style={{ padding: '8px 10px', textAlign: 'center' }}>Target OUT</th>
                  <th style={{ padding: '8px 10px', textAlign: 'center' }}>Hasil Sirkuit</th>
                  <th style={{ padding: '8px 10px', textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {level.truthTable.map((row, idx) => {
                  const vals = evaluateCircuit(level.nodes, row.inputs, gateOverrides);
                  const actual = Boolean(vals[level.outputNodeId]);
                  const allChosen = editableNodes.every((n) => Boolean(gateOverrides[n.id]));
                  const match = allChosen && actual === row.expectedOutput;
                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(148,163,184,0.08)' }}>
                      {Object.values(row.inputs).map((v, j) => (
                        <td key={j} style={{ padding: '8px 10px', textAlign: 'center' }} className="mono">
                          {v ? '1' : '0'}
                        </td>
                      ))}
                      <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700 }} className="mono">
                        {row.expectedOutput ? '1' : '0'}
                      </td>
                      <td
                        style={{
                          padding: '8px 10px',
                          textAlign: 'center',
                          color: allChosen ? (match ? '#34d399' : '#fb7185') : 'var(--text-muted)',
                        }}
                        className="mono"
                      >
                        {allChosen ? (actual ? '1' : '0') : '—'}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        {!allChosen ? 'Menunggu' : match ? '✓ Cocok' : '✗ Belum'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Cheat Sheet */}
      <div
        style={{
          marginTop: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: 8,
        }}
      >
        {(Object.keys(GATE_DESCRIPTIONS) as GateType[]).map((g) => (
          <div
            key={g}
            style={{
              padding: '8px 11px',
              borderRadius: 10,
              background: 'rgba(15, 23, 42, 0.55)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.76rem',
            }}
          >
            <strong className="mono" style={{ color: 'var(--accent-cyan)' }}>{g}:</strong>{' '}
            <span style={{ color: 'var(--text-secondary)' }}>{GATE_DESCRIPTIONS[g]}</span>
          </div>
        ))}
      </div>

      {isSolved && (
        <div className="banner-success">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Zap size={20} color="#34d399" />
            <div>
              <strong>Sirkuit Sempurna! (+{level.xp} XP)</strong>
              <div style={{ fontSize: '0.84rem', color: '#a7f3d0' }}>
                Logika Boolean kamu berhasil memenuhi kondisi level ini.
              </div>
            </div>
          </div>
          {levelIdx < GATE_LEVELS.length - 1 && (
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
