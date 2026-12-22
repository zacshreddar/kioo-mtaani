/**
 * Jigsaw geometry — pure functions, no React, so it can be tested in Node.
 *
 * Every piece gets an SVG outline with real interlocking tabs and sockets.
 * Each internal edge is generated ONCE and shared by the two pieces that meet
 * there (one traverses it forwards, the other in reverse), so neighbours fit
 * together exactly with no gaps or overlaps.
 *
 * The tab curve follows the classic three-bezier knob used by most jigsaw
 * generators, with a little seeded jitter so no two edges look identical.
 */

export type Pt = [number, number];
type Seg = [Pt, Pt, Pt];
type Edge = { start: Pt; segs: Seg[] };

export type Jigsaw = {
  cols: number;
  rows: number;
  cell: number;
  width: number;
  height: number;
  /** Outline path per piece, indexed r * cols + c. */
  paths: string[];
};

/** Small seeded RNG (mulberry32) so a puzzle can be rebuilt from its seed. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const num = (v: number) => Math.round(v * 100) / 100;
const pt = (p: Pt) => `${num(p[0])} ${num(p[1])}`;

const forward = (e: Edge) =>
  e.segs.map(([a, b, c]) => `C${pt(a)} ${pt(b)} ${pt(c)}`).join("");

/** The same curve walked backwards: controls swap, endpoints step back. */
const reverse = (e: Edge) => {
  const [s0, s1, s2] = e.segs;
  return (
    `C${pt(s2[1])} ${pt(s2[0])} ${pt(s1[2])}` +
    `C${pt(s1[1])} ${pt(s1[0])} ${pt(s0[2])}` +
    `C${pt(s0[1])} ${pt(s0[0])} ${pt(e.start)}`
  );
}

export function makeJigsaw(
  cols: number,
  rows: number,
  cell: number,
  seed: number,
): Jigsaw {
  const rand = rng(seed);
  const t = 0.1; // tab size
  const j = 0.04; // jitter
  const jit = () => (rand() * 2 - 1) * j;

  const edge = (x0: number, y0: number, x1: number, y1: number): Edge => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    const ux = dx / L;
    const uy = dy / L;
    const nx = -uy;
    const ny = ux;
    const s = rand() < 0.5 ? -1 : 1; // tab or socket
    const a = jit();
    const b = jit();
    const c = jit();
    const d = jit();
    const e = jit();
    const at = (l: number, w: number): Pt => [
      x0 + ux * l * L + nx * w * L * s,
      y0 + uy * l * L + ny * w * L * s,
    ];
    return {
      start: [x0, y0],
      segs: [
        [at(0.2, a), at(0.5 + b + d, -t + c), at(0.5 - t + b, t + c)],
        [at(0.5 - 2 * t + b - d, 3 * t + c), at(0.5 + 2 * t + b - d, 3 * t + c), at(0.5 + t + b, t + c)],
        [at(0.5 + b + d, -t + c), at(0.8, e), at(1, 0)],
      ],
    };
  };

  // h[r][c]: horizontal edge on the line y = r*cell, from column c to c+1.
  const h: (Edge | null)[][] = Array.from({ length: rows + 1 }, (_, r) =>
    Array.from({ length: cols }, (_, c) =>
      r === 0 || r === rows ? null : edge(c * cell, r * cell, (c + 1) * cell, r * cell),
    ),
  );
  // v[r][c]: vertical edge on the line x = c*cell, from row r to r+1.
  const v: (Edge | null)[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols + 1 }, (_, c) =>
      c === 0 || c === cols ? null : edge(c * cell, r * cell, c * cell, (r + 1) * cell),
    ),
  );

  const paths: string[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const x = c * cell;
      const y = r * cell;
      const top = h[r][c];
      const right = v[r][c + 1];
      const bottom = h[r + 1][c];
      const left = v[r][c];

      let d = `M${x} ${y}`;
      d += top ? forward(top) : `L${x + cell} ${y}`;
      d += right ? forward(right) : `L${x + cell} ${y + cell}`;
      d += bottom ? reverse(bottom) : `L${x} ${y + cell}`;
      d += left ? reverse(left) : `L${x} ${y}`;
      paths.push(`${d}Z`);
    }
  }

  return { cols, rows, cell, width: cols * cell, height: rows * cell, paths };
}

/**
 * Starting positions: each piece is dropped somewhere around the board, spread
 * out so none hides another. Returns the OFFSET from each piece's home spot —
 * (0, 0) means correctly placed.
 */
export function scatter(
  cols: number,
  rows: number,
  cell: number,
  margin: number,
  seed: number,
): { x: number; y: number }[] {
  const rand = rng(seed ^ 0x9e3779b9);
  const W = cols * cell;
  const H = rows * cell;
  // Tabs stick out ~25% of a cell past the piece's square, so keep that much
  // clear of the canvas edge or they get clipped.
  const pad = cell * 0.28;
  const minX = -margin + pad;
  const maxX = W + margin - cell - pad;
  const minY = -margin + pad;
  const maxY = H + margin - cell - pad;

  const centres: Pt[] = [];
  const out: { x: number; y: number }[] = [];

  for (let i = 0; i < cols * rows; i += 1) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    let best: Pt = [minX, minY];
    let bestScore = -Infinity;

    for (let k = 0; k < 60; k += 1) {
      const ax = minX + rand() * (maxX - minX);
      const ay = minY + rand() * (maxY - minY);
      const cx = ax + cell / 2;
      const cy = ay + cell / 2;

      let nearest = Infinity;
      for (const q of centres) nearest = Math.min(nearest, Math.hypot(cx - q[0], cy - q[1]));

      // Favour spots outside the board so the frame stays visible.
      const onBoard =
        cx > 0.3 * cell && cx < W - 0.3 * cell && cy > 0.3 * cell && cy < H - 0.3 * cell;
      const score = (centres.length ? nearest : cell) * (onBoard ? 0.2 : 1);
      if (score > bestScore) {
        bestScore = score;
        best = [ax, ay];
      }
    }

    centres.push([best[0] + cell / 2, best[1] + cell / 2]);
    out.push({ x: best[0] - c * cell, y: best[1] - r * cell });
  }
  return out;
}
