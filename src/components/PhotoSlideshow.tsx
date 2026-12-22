"use client";

import { useCallback, useEffect, useState } from "react";

export type FeaturedPhoto = {
  id: number;
  caption: string | null;
  author: string | null;
};

const INTERVAL = 5500;

/**
 * Photos of the week. Auto-advances, pauses while someone hovers or focuses it,
 * and stays still for anyone who has asked their device for reduced motion.
 */
export function PhotoSlideshow({ photos: all }: { photos: FeaturedPhoto[] }) {
  // A photo that fails to load (deleted since this page was built) is skipped
  // rather than shown as a broken-image icon.
  const [failed, setFailed] = useState<number[]>([]);
  const photos = all.filter((p) => !failed.includes(p.id));
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);

  const count = photos.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const go = useCallback(
    (n: number) => setIndex(((n % count) + count) % count),
    [count],
  );

  useEffect(() => {
    if (count < 2 || !playing || held || reduced) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => clearInterval(t);
  }, [count, playing, held, reduced]);

  if (count === 0) {
    return (
      <div className="slides-empty">
        <p>
          <strong>No photos yet — yours could be the first.</strong>
        </p>
        <p className="note" style={{ margin: "6px 0 16px" }}>
          Solve the puzzle and send us a photo of your mtaa. We feature the best
          ones here every week.
        </p>
        <a className="btn" href="/puzzle">
          Play the puzzle
        </a>
      </div>
    );
  }

  const at = index % count;
  const current = photos[at];

  return (
    <div
      className="slides"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos of the week"
    >
      <div className="slides-frame">
        {photos.map((p, i) => (
          <figure
            key={p.id}
            className={`slide${i === at ? " on" : ""}`}
            aria-hidden={i !== at}
          >
            <img
              src={`/api/photos/${p.id}`}
              alt={p.caption || `Reader photo ${i + 1} of ${count}`}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              onError={() => setFailed((f) => (f.includes(p.id) ? f : [...f, p.id]))}
            />
          </figure>
        ))}

        {(current.caption || current.author) && (
          <div className="slide-cap" aria-live="polite">
            {current.caption && <span>{current.caption}</span>}
            {current.author && <em>— {current.author}</em>}
          </div>
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              className="slide-nav prev"
              onClick={() => go(index - 1)}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              type="button"
              className="slide-nav next"
              onClick={() => go(index + 1)}
              aria-label="Next photo"
            >
              ›
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="slide-bar">
          <div className="slide-dots">
            {photos.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={i === at ? "on" : undefined}
                onClick={() => go(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === at}
              />
            ))}
          </div>
          <button
            type="button"
            className="btn alt sm"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={!playing}
          >
            {playing && !reduced ? "Pause" : "Play"}
          </button>
        </div>
      )}
    </div>
  );
}
