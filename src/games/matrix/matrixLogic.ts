export type ShapeKind = 'circle' | 'square' | 'triangle' | 'diamond';
export type FillKind = 'solid' | 'outline' | 'striped';

export interface MatrixCell {
  shape: ShapeKind;
  count: number; // 1 | 2 | 3
  fill: FillKind;
  color: string;
  rotation?: number; // degrees
}

export interface VisualMatrixPuzzle {
  id: string;
  kind: 'visual-matrix';
  title: string;
  difficulty: 'Dasar' | 'Menengah' | 'Mahir';
  xp: number;
  prompt: string;
  /** 8 cells (row-major 3x3 without bottom-right cell [2][2]) */
  cells: MatrixCell[];
  options: MatrixCell[];
  correctIndex: number;
  explanation: string;
}

export interface SequenceLogicPuzzle {
  id: string;
  kind: 'sequence';
  title: string;
  difficulty: 'Dasar' | 'Menengah' | 'Mahir';
  xp: number;
  prompt: string;
  clues: string[];
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type MatrixPuzzle = VisualMatrixPuzzle | SequenceLogicPuzzle;

const C_CYAN = '#22d3ee';
const C_AMBER = '#f59e0b';
const C_VIOLET = '#a78bfa';

export const MATRIX_PUZZLES: MatrixPuzzle[] = [
  {
    id: 'mat-1',
    kind: 'visual-matrix',
    title: 'Progresi Bentuk & Jumlah',
    difficulty: 'Dasar',
    xp: 35,
    prompt: 'Amati pola di setiap baris dan kolom. Simbol mana yang melengkapi kotak kanan bawah?',
    cells: [
      { shape: 'circle', count: 1, fill: 'solid', color: C_CYAN },
      { shape: 'circle', count: 2, fill: 'solid', color: C_CYAN },
      { shape: 'circle', count: 3, fill: 'solid', color: C_CYAN },
      { shape: 'triangle', count: 1, fill: 'solid', color: C_AMBER },
      { shape: 'triangle', count: 2, fill: 'solid', color: C_AMBER },
      { shape: 'triangle', count: 3, fill: 'solid', color: C_AMBER },
      { shape: 'square', count: 1, fill: 'solid', color: C_VIOLET },
      { shape: 'square', count: 2, fill: 'solid', color: C_VIOLET },
    ],
    options: [
      { shape: 'square', count: 2, fill: 'outline', color: C_VIOLET },
      { shape: 'square', count: 3, fill: 'solid', color: C_VIOLET },
      { shape: 'circle', count: 3, fill: 'solid', color: C_VIOLET },
      { shape: 'square', count: 3, fill: 'solid', color: C_CYAN },
    ],
    correctIndex: 1,
    explanation:
      'Setiap baris menggunakan 1 bentuk dan 1 warna yang sama (baris 3 = persegi ungu), sementara jumlah simbol bertambah 1 → 2 → 3 dari kiri ke kanan.',
  },
  {
    id: 'mat-2',
    kind: 'visual-matrix',
    title: 'Distribusi Latin 3×3',
    difficulty: 'Dasar',
    xp: 40,
    prompt: 'Setiap baris dan kolom memuat tepat satu jenis bentuk dan satu jenis isian. Apa isi kotak yang hilang?',
    cells: [
      { shape: 'circle', count: 1, fill: 'solid', color: C_CYAN },
      { shape: 'triangle', count: 1, fill: 'outline', color: C_AMBER },
      { shape: 'square', count: 1, fill: 'striped', color: C_VIOLET },
      { shape: 'triangle', count: 1, fill: 'striped', color: C_VIOLET },
      { shape: 'square', count: 1, fill: 'solid', color: C_CYAN },
      { shape: 'circle', count: 1, fill: 'outline', color: C_AMBER },
      { shape: 'square', count: 1, fill: 'outline', color: C_AMBER },
      { shape: 'circle', count: 1, fill: 'striped', color: C_VIOLET },
    ],
    options: [
      { shape: 'triangle', count: 1, fill: 'solid', color: C_CYAN },
      { shape: 'triangle', count: 1, fill: 'outline', color: C_CYAN },
      { shape: 'diamond', count: 1, fill: 'solid', color: C_CYAN },
      { shape: 'circle', count: 1, fill: 'solid', color: C_AMBER },
    ],
    correctIndex: 0,
    explanation:
      'Baris ke-3 sudah memiliki Persegi (outline) dan Lingkaran (striped), sehingga kotak terakhir harus Segitiga dengan isian solid berwarna sian.',
  },
  {
    id: 'mat-3',
    kind: 'sequence',
    title: 'Deret Selisih Bertingkat',
    difficulty: 'Dasar',
    xp: 40,
    prompt: 'Temukan angka yang tepat untuk menggantikan tanda tanya (?) pada pola berikut:',
    clues: ['3   →   6   →   11   →   18   →   27   →   ?'],
    options: ['36', '38', '40', '35'],
    correctIndex: 1,
    explanation:
      'Selisih antar suku berturut-turut adalah +3, +5, +7, +9 (bilangan ganjil berurutan). Maka langkah berikutnya adalah 27 + 11 = 38.',
  },
  {
    id: 'mat-4',
    kind: 'visual-matrix',
    title: 'Rotasi & Warna Bergeser',
    difficulty: 'Menengah',
    xp: 55,
    prompt: 'Perhatikan arah rotasi segitiga dan pergeseran warnanya di setiap baris.',
    cells: [
      { shape: 'triangle', count: 1, fill: 'solid', color: C_CYAN, rotation: 0 },
      { shape: 'triangle', count: 1, fill: 'solid', color: C_AMBER, rotation: 90 },
      { shape: 'triangle', count: 1, fill: 'solid', color: C_VIOLET, rotation: 180 },
      { shape: 'triangle', count: 1, fill: 'outline', color: C_AMBER, rotation: 90 },
      { shape: 'triangle', count: 1, fill: 'outline', color: C_VIOLET, rotation: 180 },
      { shape: 'triangle', count: 1, fill: 'outline', color: C_CYAN, rotation: 270 },
      { shape: 'triangle', count: 1, fill: 'striped', color: C_VIOLET, rotation: 180 },
      { shape: 'triangle', count: 1, fill: 'striped', color: C_CYAN, rotation: 270 },
    ],
    options: [
      { shape: 'triangle', count: 1, fill: 'striped', color: C_AMBER, rotation: 0 },
      { shape: 'triangle', count: 1, fill: 'striped', color: C_AMBER, rotation: 90 },
      { shape: 'triangle', count: 1, fill: 'solid', color: C_AMBER, rotation: 0 },
      { shape: 'triangle', count: 1, fill: 'striped', color: C_VIOLET, rotation: 0 },
    ],
    correctIndex: 0,
    explanation:
      'Setiap langkah ke kanan memutar segitiga +90° searah jarum jam dan menggeser warna Sian → Kuning → Ungu → Sian. Baris 3 memakai pola bergaris (striped): 270° + 90° = 0° dengan warna Kuning.',
  },
  {
    id: 'mat-5',
    kind: 'sequence',
    title: 'Deduksi Tiga Kotak',
    difficulty: 'Menengah',
    xp: 60,
    prompt: 'Terdapat 3 kotak berlabel EMAS, PERAK, dan PERUNGGU. Hanya SATU pernyataan di bawah yang BENAR. Di mana kunci berada?',
    clues: [
      'Kotak EMAS bertuliskan: "Kunci ada di kotak ini."',
      'Kotak PERAK bertuliskan: "Kunci TIDAK ada di kotak ini."',
      'Kotak PERUNGGU bertuliskan: "Kunci TIDAK ada di kotak EMAS."',
    ],
    options: ['Di kotak EMAS', 'Di kotak PERAK', 'Di kotak PERUNGGU', 'Tidak dapat ditentukan'],
    correctIndex: 1,
    explanation:
      'Uji tiap kemungkinan: Jika kunci di PERAK, maka EMAS salah (✓), PERAK salah (✓), dan PERUNGGU benar (✓) — tepat 1 pernyataan benar! Jika di EMAS, EMAS & PERAK & PERUNGGU menghasilkan 2 benar. Jika di PERUNGGU, PERAK & PERUNGGU keduanya benar.',
  },
  {
    id: 'mat-6',
    kind: 'visual-matrix',
    title: 'Penjumlahan & Pembatalan Kolom',
    difficulty: 'Mahir',
    xp: 75,
    prompt: 'Amati jumlah elemen pada kolom 1 dan kolom 2 untuk menentukan hasil pada kolom 3 di setiap baris.',
    cells: [
      { shape: 'diamond', count: 1, fill: 'solid', color: C_CYAN },
      { shape: 'diamond', count: 2, fill: 'solid', color: C_CYAN },
      { shape: 'diamond', count: 3, fill: 'solid', color: C_CYAN },
      { shape: 'circle', count: 3, fill: 'outline', color: C_AMBER },
      { shape: 'circle', count: 1, fill: 'outline', color: C_AMBER },
      { shape: 'circle', count: 2, fill: 'outline', color: C_AMBER },
      { shape: 'square', count: 2, fill: 'striped', color: C_VIOLET },
      { shape: 'square', count: 1, fill: 'striped', color: C_VIOLET },
    ],
    options: [
      { shape: 'square', count: 3, fill: 'striped', color: C_VIOLET },
      { shape: 'square', count: 1, fill: 'striped', color: C_VIOLET },
      { shape: 'square', count: 2, fill: 'solid', color: C_VIOLET },
      { shape: 'diamond', count: 3, fill: 'striped', color: C_VIOLET },
    ],
    correctIndex: 0,
    explanation:
      'Aturannya adalah selisih mutlak atau penjumlahan? Cek baris 1 (1+2=3) dan baris 2 (3-1=2): perhatikan bahwa pada baris 1 (solid) dijumlahkan, baris 2 (outline) dikurangkan, atau lebih konsisten: periksa jumlah total tiap baris! Baris 1 = 1,2,3 (total 6); Baris 2 = 3,1,2 (total 6); Baris 3 = 2,1,? → agar himpunannya {1,2,3} (total 6), jawabannya adalah 3!',
  },
  {
    id: 'mat-7',
    kind: 'sequence',
    title: 'Kombinasi Logika Fibonacci Ganda',
    difficulty: 'Mahir',
    xp: 80,
    prompt: 'Temukan dua pola yang berjalan berselang-seling untuk mengisi (?):',
    clues: ['2,   5,   4,   10,   8,   15,   16,   ?'],
    options: ['20', '32', '24', '18'],
    correctIndex: 0,
    explanation:
      'Posisi ganjil dikali 2: (2, 4, 8, 16). Posisi genap ditambah 5: (5, 10, 15, ...). Karena tanda (?) berada di posisi ke-8 (genap), nilainya 15 + 5 = 20.',
  },
  {
    id: 'mat-8',
    kind: 'sequence',
    title: 'Urutan Kursi Analisis',
    difficulty: 'Mahir',
    xp: 85,
    prompt: 'Empat analis (Raka, Sinta, Tio, Vina) duduk berjajar dari kursi 1 hingga 4 (kiri ke kanan). Siapa yang duduk di kursi 4?',
    clues: [
      '1. Tio duduk di antara Sinta dan Raka, dan Tio bukan di kursi 3.',
      '2. Sinta duduk di sebelah kiri Tio.',
      '3. Vina duduk tepat di sebelah kanan Raka.',
    ],
    options: ['Raka', 'Sinta', 'Tio', 'Vina'],
    correctIndex: 3,
    explanation:
      'Dari petunjuk (1), Tio berada di antara dua orang (hanya mungkin kursi 2 atau 3), dan bukan kursi 3, maka Tio = kursi 2. Dari petunjuk (2), Sinta di kiri Tio sehingga Sinta = kursi 1. Tersisa kursi 3 & 4 untuk pasangan bersebelahan Raka–Vina (petunjuk 3), sehingga Raka = kursi 3 dan Vina = kursi 4.',
  },
];
