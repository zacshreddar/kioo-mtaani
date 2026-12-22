"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { READER_PAGES } from "@/lib/site";

type SiteCtx = { openReader: () => void };

const noop = () => {};
const Ctx = createContext<SiteCtx>({ openReader: noop });
export const useSite = () => useContext(Ctx);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [readerOpen, setReaderOpen] = useState(false);
  const openReader = useCallback(() => setReaderOpen(true), []);
  const closeReader = useCallback(() => setReaderOpen(false), []);

  return (
    <Ctx.Provider value={{ openReader }}>
      {children}
      <Reader open={readerOpen} onClose={closeReader} />
    </Ctx.Provider>
  );
}

const pageSrc = (n: number) => `/pages/p-${String(n).padStart(2, "0")}.jpg`;

/** The 21 spreads of Issue 01, readable in the browser. */
function Reader({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [page, setPage] = useState(1);
  const swipeX = useRef<number | null>(null);

  const go = useCallback((n: number) => {
    setPage((cur) => Math.max(1, Math.min(READER_PAGES, n)));
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(page + 1);
      else if (e.key === "ArrowLeft") go(page - 1);
      else if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, page, go, onClose]);

  useEffect(() => {
    if (!open || page >= READER_PAGES) return;
    const img = new Image();
    img.src = pageSrc(page + 1);
  }, [open, page]);

  return (
    <div
      id="reader"
      className={open ? "on" : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Magazine reader"
      aria-hidden={!open}
    >
      <div className="bar">
        <span>
          Page {page} / {READER_PAGES}
        </span>
        <span className="mid">Kioo Mtaani · Issue 01</span>
        <button type="button" onClick={onClose}>
          Close ✕
        </button>
      </div>
      <div
        className="stage"
        onTouchStart={(e) => (swipeX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (swipeX.current === null) return;
          const dx = e.changedTouches[0].clientX - swipeX.current;
          if (Math.abs(dx) > 50) go(page + (dx < 0 ? 1 : -1));
          swipeX.current = null;
        }}
      >
        <button
          type="button"
          className="arrow prev"
          aria-label="Previous page"
          onClick={() => go(page - 1)}
          disabled={page === 1}
        >
          ‹
        </button>
        <img src={pageSrc(page)} alt={`Kioo Mtaani Issue 01, page ${page}`} />
        <button
          type="button"
          className="arrow next"
          aria-label="Next page"
          onClick={() => go(page + 1)}
          disabled={page === READER_PAGES}
        >
          ›
        </button>
      </div>
      <div className="foot">
        Swipe or use ← → keys ·{" "}
        <a href="/kioo-mtaani-issue-01.pdf" download>
          Download PDF
        </a>
      </div>
    </div>
  );
}
