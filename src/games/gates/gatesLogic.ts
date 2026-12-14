export type GateType = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR' | 'NOT';

export interface CircuitNode {
  id: string;
  type: 'INPUT' | GateType;
  label?: string;
  /** References to node IDs feeding into this gate */
  inputs: string[];
  /** Visual grid column (0 = inputs, 1..n = gate layers) */
  col: number;
  /** Visual row position (0..100 percentage or slot index) */
  row: number;
  /** If true, the player chooses the gate type for this slot */
  editable?: boolean;
  /** Allowed gate choices when editable */
  allowedGates?: GateType[];
}

export interface TruthRow {
  inputs: Record<string, boolean>;
  expectedOutput: boolean;
}

export interface GateLevel {
  id: string;
  title: string;
  difficulty: 'Dasar' | 'Menengah' | 'Mahir';
  mode: 'inputs' | 'gates';
  description: string;
  hint: string;
  xp: number;
  nodes: CircuitNode[];
  outputNodeId: string;
  /** Initial input values for live sandbox testing */
  initialInputs: Record<string, boolean>;
  /** Target output when mode === 'inputs' */
  targetOutput?: boolean;
  /** Truth table rows to satisfy when mode === 'gates' */
  truthTable?: TruthRow[];
}

export function evalGate(type: GateType, a: boolean, b?: boolean): boolean {
  switch (type) {
    case 'NOT':
      return !a;
    case 'AND':
      return Boolean(a && b);
    case 'OR':
      return Boolean(a || b);
    case 'XOR':
      return Boolean(a) !== Boolean(b);
    case 'NAND':
      return !(a && b);
    case 'NOR':
      return !(a || b);
  }
}

export function evaluateCircuit(
  nodes: CircuitNode[],
  inputValues: Record<string, boolean>,
  gateOverrides: Record<string, GateType> = {}
): Record<string, boolean> {
  const values: Record<string, boolean> = {};
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  function compute(id: string, visited = new Set<string>()): boolean {
    if (id in values) return values[id];
    if (visited.has(id)) return false;
    visited.add(id);

    const node = nodeMap.get(id);
    if (!node) return false;

    if (node.type === 'INPUT') {
      const val = Boolean(inputValues[id]);
      values[id] = val;
      return val;
    }

    const effectiveType = (node.editable && gateOverrides[id]) || node.type;
    const inA = node.inputs[0] ? compute(node.inputs[0], visited) : false;
    const inB = node.inputs[1] ? compute(node.inputs[1], visited) : false;
    const result = evalGate(effectiveType, inA, inB);
    values[id] = result;
    return result;
  }

  for (const node of nodes) {
    compute(node.id);
  }
  return values;
}

export function checkGateLevelSolved(
  level: GateLevel,
  inputValues: Record<string, boolean>,
  gateOverrides: Record<string, GateType>
): boolean {
  if (level.mode === 'inputs') {
    const vals = evaluateCircuit(level.nodes, inputValues, gateOverrides);
    return vals[level.outputNodeId] === Boolean(level.targetOutput ?? true);
  }

  // mode === 'gates': all editable nodes must have a selected gate and pass every truth table row
  const editableNodes = level.nodes.filter((n) => n.editable);
  if (editableNodes.some((n) => !gateOverrides[n.id])) {
    return false;
  }

  const rows = level.truthTable ?? [];
  return rows.every((row) => {
    const vals = evaluateCircuit(level.nodes, row.inputs, gateOverrides);
    return vals[level.outputNodeId] === row.expectedOutput;
  });
}

export const GATE_LEVELS: GateLevel[] = [
  {
    id: 'gate-1',
    title: 'Gerbang Dasar AND & NOT',
    difficulty: 'Dasar',
    mode: 'inputs',
    description: 'Atur sakelar input A dan B agar lampu output menyala (bernilai 1).',
    hint: 'Gerbang NOT membalik sinyal B (0 menjadi 1). Gerbang AND butuh kedua input bernilai 1.',
    xp: 35,
    initialInputs: { A: false, B: true },
    targetOutput: true,
    outputNodeId: 'G2',
    nodes: [
      { id: 'A', type: 'INPUT', label: 'A', inputs: [], col: 0, row: 0 },
      { id: 'B', type: 'INPUT', label: 'B', inputs: [], col: 0, row: 2 },
      { id: 'G1', type: 'NOT', inputs: ['B'], col: 1, row: 2 },
      { id: 'G2', type: 'AND', inputs: ['A', 'G1'], col: 2, row: 1 },
    ],
  },
  {
    id: 'gate-2',
    title: 'Menyeimbangkan XOR',
    difficulty: 'Dasar',
    mode: 'inputs',
    description: 'Nyalakan output akhir (1) menggunakan tiga input A, B, dan C.',
    hint: 'XOR menghasilkan 1 jika kedua inputnya berbeda. Agar AND terakhir bernilai 1, kedua cabangnya harus 1.',
    xp: 40,
    initialInputs: { A: true, B: true, C: true },
    targetOutput: true,
    outputNodeId: 'G3',
    nodes: [
      { id: 'A', type: 'INPUT', label: 'A', inputs: [], col: 0, row: 0 },
      { id: 'B', type: 'INPUT', label: 'B', inputs: [], col: 0, row: 1 },
      { id: 'C', type: 'INPUT', label: 'C', inputs: [], col: 0, row: 2 },
      { id: 'G1', type: 'XOR', inputs: ['A', 'B'], col: 1, row: 0 },
      { id: 'G2', type: 'NOT', inputs: ['C'], col: 1, row: 2 },
      { id: 'G3', type: 'AND', inputs: ['G1', 'G2'], col: 2, row: 1 },
    ],
  },
  {
    id: 'gate-3',
    title: 'Misteri Gerbang Tunggal',
    difficulty: 'Dasar',
    mode: 'gates',
    description: 'Pilih jenis gerbang yang tepat pada slot G1 agar semua baris Tabel Kebenaran terpenuhi.',
    hint: 'Perhatikan kapan output bernilai 1: hanya saat A dan B berbeda!',
    xp: 45,
    initialInputs: { A: true, B: false },
    outputNodeId: 'G1',
    nodes: [
      { id: 'A', type: 'INPUT', label: 'A', inputs: [], col: 0, row: 0 },
      { id: 'B', type: 'INPUT', label: 'B', inputs: [], col: 0, row: 2 },
      {
        id: 'G1',
        type: 'AND',
        inputs: ['A', 'B'],
        col: 1,
        row: 1,
        editable: true,
        allowedGates: ['AND', 'OR', 'XOR', 'NAND'],
      },
    ],
    truthTable: [
      { inputs: { A: false, B: false }, expectedOutput: false },
      { inputs: { A: false, B: true }, expectedOutput: true },
      { inputs: { A: true, B: false }, expectedOutput: true },
      { inputs: { A: true, B: true }, expectedOutput: false },
    ],
  },
  {
    id: 'gate-4',
    title: 'Perangkap NAND & NOR',
    difficulty: 'Menengah',
    mode: 'inputs',
    description: 'Temukan kombinasi input A, B, C yang membuat gerbang NOR akhir menghasilkan 1.',
    hint: 'Gerbang NOR bernilai 1 hanya jika KEDUA inputnya (G1 dan G2) bernilai 0.',
    xp: 50,
    initialInputs: { A: true, B: false, C: false },
    targetOutput: true,
    outputNodeId: 'G3',
    nodes: [
      { id: 'A', type: 'INPUT', label: 'A', inputs: [], col: 0, row: 0 },
      { id: 'B', type: 'INPUT', label: 'B', inputs: [], col: 0, row: 1 },
      { id: 'C', type: 'INPUT', label: 'C', inputs: [], col: 0, row: 2 },
      { id: 'G1', type: 'NAND', inputs: ['A', 'B'], col: 1, row: 0 },
      { id: 'G2', type: 'XOR', inputs: ['B', 'C'], col: 1, row: 2 },
      { id: 'G3', type: 'NOR', inputs: ['G1', 'G2'], col: 2, row: 1 },
    ],
  },
  {
    id: 'gate-5',
    title: 'Perbaiki Sirkuit Komparator',
    difficulty: 'Menengah',
    mode: 'gates',
    description: 'Tentukan gerbang G1 dan G3 agar sirkuit bernilai 1 HANYA ketika A = B (XNOR).',
    hint: 'G2 (NOR) sudah mendeteksi saat A=0 dan B=0. G1 harus mendeteksi saat A=1 dan B=1, lalu G3 menggabungkan keduanya!',
    xp: 60,
    initialInputs: { A: false, B: false },
    outputNodeId: 'G3',
    nodes: [
      { id: 'A', type: 'INPUT', label: 'A', inputs: [], col: 0, row: 0 },
      { id: 'B', type: 'INPUT', label: 'B', inputs: [], col: 0, row: 2 },
      {
        id: 'G1',
        type: 'XOR',
        inputs: ['A', 'B'],
        col: 1,
        row: 0,
        editable: true,
        allowedGates: ['AND', 'OR', 'XOR', 'NAND'],
      },
      { id: 'G2', type: 'NOR', inputs: ['A', 'B'], col: 1, row: 2 },
      {
        id: 'G3',
        type: 'AND',
        inputs: ['G1', 'G2'],
        col: 2,
        row: 1,
        editable: true,
        allowedGates: ['AND', 'OR', 'XOR', 'NOR'],
      },
    ],
    truthTable: [
      { inputs: { A: false, B: false }, expectedOutput: true },
      { inputs: { A: false, B: true }, expectedOutput: false },
      { inputs: { A: true, B: false }, expectedOutput: false },
      { inputs: { A: true, B: true }, expectedOutput: true },
    ],
  },
  {
    id: 'gate-6',
    title: 'Pemilih Sinyal (Mux)',
    difficulty: 'Mahir',
    mode: 'gates',
    description: 'Bangun logika: jika A=1 maka output mengikuti C, jika A=0 maka output mengikuti B. Lengkapi G1 & G3.',
    hint: 'G1 menyaring jalur B saat A=0 (A dibalik oleh NOT). G3 menggabungkan kedua jalur!',
    xp: 75,
    initialInputs: { A: true, B: false, C: true },
    outputNodeId: 'G3',
    nodes: [
      { id: 'A', type: 'INPUT', label: 'A (Pilih)', inputs: [], col: 0, row: 1 },
      { id: 'B', type: 'INPUT', label: 'B', inputs: [], col: 0, row: 0 },
      { id: 'C', type: 'INPUT', label: 'C', inputs: [], col: 0, row: 2 },
      { id: 'N1', type: 'NOT', inputs: ['A'], col: 1, row: 0 },
      {
        id: 'G1',
        type: 'OR',
        inputs: ['B', 'N1'],
        col: 2,
        row: 0,
        editable: true,
        allowedGates: ['AND', 'OR', 'XOR', 'NAND'],
      },
      { id: 'G2', type: 'AND', inputs: ['A', 'C'], col: 2, row: 2 },
      {
        id: 'G3',
        type: 'AND',
        inputs: ['G1', 'G2'],
        col: 3,
        row: 1,
        editable: true,
        allowedGates: ['AND', 'OR', 'XOR', 'NOR'],
      },
    ],
    truthTable: [
      { inputs: { A: false, B: false, C: true }, expectedOutput: false },
      { inputs: { A: false, B: true, C: false }, expectedOutput: true },
      { inputs: { A: true, B: true, C: false }, expectedOutput: false },
      { inputs: { A: true, B: false, C: true }, expectedOutput: true },
    ],
  },
];
