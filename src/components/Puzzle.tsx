"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PhotoUpload } from "@/components/PhotoUpload";
import { makeJigsaw, scatter, type Jigsaw } from "@/lib/jigsaw";
import type { PuzzleImage } from "@/lib/puzzles";

/* Board geometry, in SVG units. The SVG scales to whatever screen it is on. */
const CELL = 200;
const MARGIN = 160; // table space around the board where pieces start
const PAD = CELL * 0.28; // a tab sticks out this far — keep it on the canvas
const SNAP = CELL * 0.32; // how close counts as "in place" (generous = easier)
const LAST_KEY = "kioo-last-puzzle";

type Piece = { id: number; x: number; y: number; locked: boolean };
type Setup = { image: PuzzleImage; geo: Jigsaw };

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** A random picture, never the same one twice in a row on this device. */
function pickImage(images: PuzzleImage[]): PuzzleImage {
  let last = "";
  try {
    last = localStorage.getItem(LAST_KEY) ?? "";
  } catch {
    /* private mode — fine */
  }
  const pool = images.length > 1 ? images.filter((i) => i.src !== last) : images;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  try {
    localStorage.setItem(LAST_KEY, pick.src);
  } catch {
    /* ignore */
  }
  return pick;
}

/** Keep a dragged piece (tabs included) inside the canvas. */
function clampTo(geo: Jigsaw, id: number, x: number, y: number) {
  const c = id % geo.cols;
  const r = Math.floor(id / geo.cols);
  const minX = -MARGIN + PAD - c * CELL;
  const maxX = geo.width + MARGIN - CELL - PAD - c * CELL;
  const minY = -MARGIN + PAD - r * CELL;
  const maxY = geo.height + MARGIN - CELL - PAD - r * CELL;
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}

export function PuzzleExperience({ images }: { images: PuzzleImage[] }) {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [order, setOrder] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  const [peek, setPeek] = useState(false);
  const [dragging, setDragging] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [hints, setHints] = useState(0);
  const [solved, setSolved] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const loadToken = useRef(0);
  const dragCleanup = useRef<(() => void) | null>(null);

  /* ------------------------------ new game ------------------------------ */
  const begin = useCallback(() => {
    dragCleanup.current?.();

    // Beginner difficulty: 3x2 on phones, 4x3 on desktop.
    const narrow = window.matchMedia("(max-width: 560px)").matches;
    const cols = narrow ? 3 : 4;
    const rows = narrow ? 2 : 3;

    const image = pickImage(images);
    const seed = Math.floor(Math.random() * 2 ** 31);
    const geo = makeJigsaw(cols, rows, CELL, seed);
    const start = scatter(cols, rows, CELL, MARGIN, seed + 1);

    setSetup({ image, geo });
    setPieces(start.map((o, id) => ({ id, x: o.x, y: o.y, locked: false })));
    setOrder(start.map((_, id) => id));
    setReady(false);
    setPeek(false);
    setDragging(null);
    setStartedAt(null);
    setElapsed(0);
    setHints(0);
    setSolved(false);

    const token = ++loadToken.current;
    const probe = new window.Image();
    const done = () => {
      if (loadToken.current === token) setReady(true);
    };
    probe.onload = done;
    probe.onerror = done;
    probe.src = image.src;
  }, [images]);

  useEffect(() => {
    begin();
    return () => dragCleanup.current?.();
  }, [begin]);

  /* -------------------------------- timer -------------------------------- */
  useEffect(() => {
    if (startedAt === null || solved) return;
    const t = setInterval(
      () => setElapsed(Math.floor((Date.now() - startedAt) / 1000)),
      1000,
    );
    return () => clearInterval(t);
  }, [startedAt, solved]);

  /* ----------------------------- solved check ----------------------------- */
  useEffect(() => {
    if (solved || pieces.length === 0) return;
    if (pieces.every((p) => p.locked)) {
      setSolved(true);
      if (startedAt !== null) setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }
  }, [pieces, solved, startedAt]);

  useEffect(() => {
    if (solved) winRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [solved]);

  /* ------------------------------ dragging ------------------------------ */
  const toBoard = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return { x: 0, y: 0 };
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  function startDrag(id: number, e: React.PointerEvent<SVGGElement>) {
    if (!setup || solved || !ready) return;
    const piece = pieces[id];
    if (!piece || piece.locked) return;
    e.preventDefault();

    const geo = setup.geo;
    const pointerId = e.pointerId;
    const grab = toBoard(e.clientX, e.clientY);
    const ox = grab.x - piece.x;
    const oy = grab.y - piece.y;

    // Raising a piece moves it in the DOM, which would drop pointer capture
    // mid-drag — so listen on window instead and it cannot be lost.
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const q = toBoard(ev.clientX, ev.clientY);
      const c = clampTo(geo, id, q.x - ox, q.y - oy);
      setPieces((ps) => ps.map((p) => (p.id === id ? { ...p, x: c.x, y: c.y } : p)));
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      dragCleanup.current = null;
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      stop();
      setDragging(null);
      setPieces((ps) =>
        ps.map((p) =>
          p.id === id && !p.locked && Math.hypot(p.x, p.y) < SNAP
            ? { ...p, x: 0, y: 0, locked: true }
            : p,
        ),
      );
    };

    dragCleanup.current?.();
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    dragCleanup.current = stop;

    setOrder((o) => [...o.filter((i) => i !== id), id]);
    setDragging(id);
    if (startedAt === null) setStartedAt(Date.now());
  }

  /** Puts one random loose piece in its place. */
  function hint() {
    if (solved) return;
    const loose = pieces.filter((p) => !p.locked);
    if (!loose.length) return;
    const pick = loose[Math.floor(Math.random() * loose.length)];
    setPieces((ps) => ps.map((p) => (p.id === pick.id ? { ...p, x: 0, y: 0, locked: true } : p)));
    setHints((h) => h + 1);
    if (startedAt === null) setStartedAt(Date.now());
  }

  /* ------------------------------- render ------------------------------- */
  if (!setup) {
    return <div className="puzzle-wrap puzzle-loading">Setting up your puzzle…</div>;
  }

  const { image, geo } = setup;
  const W = geo.width;
  const H = geo.height;
  const placed = pieces.filter((p) => p.locked).length;

  // Placed pieces sit underneath; loose ones stack in the order last touched.
  const renderIds = [
    ...pieces.filter((p) => p.locked).map((p) => p.id),
    ...order.filter((id) => pieces[id] && !pieces[id].locked),
  ];

  const gridLines: string[] = [];
  for (let c = 1; c < geo.cols; c += 1) gridLines.push(`M${c * CELL} 0V${H}`);
  for (let r = 1; r < geo.rows; r += 1) gridLines.push(`M0 ${r * CELL}H${W}`);

  return (
    <>
      <div className="puzzle-bar">
        <div className="puzzle-stats" aria-live="polite">
          <span>
            <strong>{placed}</strong> / {pieces.length} placed
          </span>
          <span>
            Time <strong>{fmt(elapsed)}</strong>
          </span>
        </div>
        <div className="puzzle-actions">
          <button type="button" className="btn alt sm" onClick={begin}>
            New picture
          </button>
          <button
            type="button"
            className="btn alt sm"
            aria-pressed={peek}
            onClick={() => setPeek((p) => !p)}
          >
            {peek ? "Hide picture" : "Show picture"}
          </button>
          <button type="button" className="btn alt sm" onClick={hint} disabled={solved}>
            Hint
          </button>
        </div>
      </div>

      <div className={`puzzle-wrap${solved ? " solved" : ""}`}>
        <svg
          ref={svgRef}
          className="puzzle-svg"
          viewBox={`${-MARGIN} ${-MARGIN} ${W + 2 * MARGIN} ${H + 2 * MARGIN}`}
          role="group"
          aria-label={`Jigsaw puzzle: ${image.title}. ${placed} of ${pieces.length} pieces placed.`}
          style={{ touchAction: solved ? "auto" : "none", pointerEvents: ready ? "auto" : "none" }}
        >
          <defs>
            <filter id="pz-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#000" floodOpacity="0.55" />
            </filter>
            {geo.paths.map((d, i) => (
              <clipPath id={`pz-c${i}`} key={i}>
                <path d={d} />
              </clipPath>
            ))}
          </defs>

          {/* the board the pieces belong on */}
          <rect x={0} y={0} width={W} height={H} fill="#101010" stroke="#3a3a3a" strokeWidth={3} strokeDasharray="12 9" />
          <image
            href={image.src}
            x={0}
            y={0}
            width={W}
            height={H}
            preserveAspectRatio="xMidYMid slice"
            opacity={peek ? 0.55 : 0.13}
          />
          <path d={gridLines.join("")} stroke="rgba(255,255,255,.07)" strokeWidth={1.5} fill="none" />

          {renderIds.map((id) => {
            const p = pieces[id];
            const d = geo.paths[id];
            return (
              <g
                key={id}
                transform={`translate(${p.x} ${p.y})`}
                className={`pz-piece${p.locked ? " locked" : ""}${dragging === id ? " drag" : ""}`}
                onPointerDown={(e) => startDrag(id, e)}
              >
                {!p.locked && <path d={d} fill="#000" filter="url(#pz-shadow)" />}
                <g clipPath={`url(#pz-c${id})`}>
                  <image
                    href={image.src}
                    x={0}
                    y={0}
                    width={W}
                    height={H}
                    preserveAspectRatio="xMidYMid slice"
                  />
                </g>
                {!solved && (
                  <>
                    <path
                      d={d}
                      fill="none"
                      stroke={p.locked ? "rgba(0,0,0,.28)" : "rgba(0,0,0,.6)"}
                      strokeWidth={p.locked ? 1.5 : 3}
                      strokeLinejoin="round"
                    />
                    {!p.locked && (
                      <path d={d} fill="none" stroke="rgba(255,255,255,.3)" strokeWidth={1} strokeLinejoin="round" />
                    )}
                  </>
                )}
              </g>
            );
          })}

          {/* Once solved, lay the whole picture over the pieces. Adjacent clipped
              edges leave hairline anti-aliasing gaps; a single image has none. */}
          {solved && (
            <image
              className="pz-final"
              href={image.src}
              x={0}
              y={0}
              width={W}
              height={H}
              preserveAspectRatio="xMidYMid slice"
              pointerEvents="none"
            />
          )}
        </svg>

        {!ready && <div className="puzzle-overlay">Loading the picture…</div>}
      </div>

      <p className="note puzzle-help">
        Drag a piece onto the board — it clicks in when it is close. Stuck? Press{" "}
        <strong>Show picture</strong> or <strong>Hint</strong>.
      </p>

      {solved && (
        <div className="puzzle-win" ref={winRef} role="status">
          <strong>
            Solved in {fmt(elapsed)}
            {hints > 0 ? ` with ${hints} hint${hints > 1 ? "s" : ""}` : ""} 🎉
          </strong>
          <span>
            “{image.title}” — photo by {image.credit}
          </span>
        </div>
      )}

      <PhotoUpload unlocked={solved} puzzle={image.title} />
    </>
  );
}
