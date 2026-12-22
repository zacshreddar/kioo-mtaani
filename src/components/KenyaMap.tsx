"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type PathEntry = { d: string; b: number[] };
export type GeoPaths = {
  view: number[];
  counties: Record<string, PathEntry>;
  constituencies: Record<string, PathEntry>;
};

type Box = [number, number, number, number];

export type MapHover = { kind: "county" | "constituency"; id: string } | null;

type Props = {
  geo: GeoPaths;
  counties: { id: string; name: string }[];
  constituencies: { id: string; name: string; county: string }[];
  countyId: string | null;
  constituencyId: string | null;
  votedId: string | null;
  fillCounty: (id: string) => string;
  fillConstituency: (id: string) => string;
  onCounty: (id: string) => void;
  onConstituency: (id: string) => void;
  onHover: (h: MapHover) => void;
};

function boxFor(b: number[], aspect: number): Box {
  const cx = (b[0] + b[2]) / 2;
  const cy = (b[1] + b[3]) / 2;
  let w = (b[2] - b[0]) * 1.3;
  let h = (b[3] - b[1]) * 1.3;
  if (w / h > aspect) h = w / aspect;
  else w = h * aspect;
  return [cx - w / 2, cy - h / 2, w, h];
}

function useAnimatedBox(target: Box): Box {
  const [box, setBox] = useState<Box>(target);
  const current = useRef<Box>(target);
  const key = target.join(",");

  useEffect(() => {
    const to = key.split(",").map(Number) as Box;
    const from = current.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 0 : 520;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      const next = from.map((v, i) => v + (to[i] - v) * e) as Box;
      current.current = next;
      setBox(next);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key]);

  return box;
}

export function KenyaMap({
  geo,
  counties,
  constituencies,
  countyId,
  constituencyId,
  votedId,
  fillCounty,
  fillConstituency,
  onCounty,
  onConstituency,
  onHover,
}: Props) {
  const aspect = geo.view[2] / geo.view[3];

  const target: Box = useMemo(() => {
    const entry = countyId ? geo.counties[countyId] : null;
    return entry ? boxFor(entry.b, aspect) : (geo.view as Box);
  }, [countyId, geo, aspect]);
  const box = useAnimatedBox(target);

  const local = useMemo(() => {
    if (!countyId) return [];
    const list = constituencies.filter((c) => c.county === countyId);
    return [...list].sort(
      (a, b) => Number(a.id === constituencyId) - Number(b.id === constituencyId),
    );
  }, [countyId, constituencyId, constituencies]);

  const keyActivate = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };

  const pin = votedId ? geo.constituencies[votedId] : null;

  return (
    <svg
      className="km"
      viewBox={box.join(" ")}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label="Map of Kenya. Choose your county, then your constituency."
    >
      {counties.map((c) => {
        const entry = geo.counties[c.id];
        if (!entry) return null;
        const active = countyId === c.id;
        if (active) return null;
        return (
          <path
            key={c.id}
            d={entry.d}
            className={`km-area${countyId ? " dim" : ""}`}
            style={{ fill: fillCounty(c.id) }}
            role="button"
            tabIndex={countyId ? -1 : 0}
            aria-label={`${c.name} county`}
            onClick={() => onCounty(c.id)}
            onKeyDown={keyActivate(() => onCounty(c.id))}
            onMouseEnter={() => onHover({ kind: "county", id: c.id })}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover({ kind: "county", id: c.id })}
            onBlur={() => onHover(null)}
          />
        );
      })}

      {local.map((c) => {
        const entry = geo.constituencies[c.id];
        if (!entry) return null;
        const selected = c.id === constituencyId;
        return (
          <path
            key={c.id}
            d={entry.d}
            className={`km-area${selected ? " sel" : ""}`}
            style={{ fill: fillConstituency(c.id) }}
            role="button"
            tabIndex={0}
            aria-label={`${c.name} constituency`}
            aria-pressed={selected}
            onClick={() => onConstituency(c.id)}
            onKeyDown={keyActivate(() => onConstituency(c.id))}
            onMouseEnter={() => onHover({ kind: "constituency", id: c.id })}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover({ kind: "constituency", id: c.id })}
            onBlur={() => onHover(null)}
          />
        );
      })}

      {pin && (
        <g className="km-pin" pointerEvents="none" aria-hidden="true">
          <circle
            cx={(pin.b[0] + pin.b[2]) / 2}
            cy={(pin.b[1] + pin.b[3]) / 2}
            r={box[2] / 48}
          />
          <circle
            cx={(pin.b[0] + pin.b[2]) / 2}
            cy={(pin.b[1] + pin.b[3]) / 2}
            r={box[2] / 130}
          />
        </g>
      )}
    </svg>
  );
}
