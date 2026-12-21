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
import { READER_PAGES, SIZES } from "@/lib/site";

export type OrderItem = { name: string; price: number; kind: string };

type SiteCtx = {
  openReader: () => void;
  openOrder: (item: OrderItem) => void;
};

const noop = () => {};
const Ctx = createContext<SiteCtx>({ openReader: noop, openOrder: noop });
export const useSite = () => useContext(Ctx);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [readerOpen, setReaderOpen] = useState(false);
  const [order, setOrder] = useState<OrderItem | null>(null);

  const openReader = useCallback(() => setReaderOpen(true), []);
  const openOrder = useCallback((item: OrderItem) => setOrder(item), []);
  const closeReader = useCallback(() => setReaderOpen(false), []);
  const closeOrder = useCallback(() => setOrder(null), []);

  return (
    <Ctx.Provider value={{ openReader, openOrder }}>
      {children}
      <Reader open={readerOpen} onClose={closeReader} />
      <OrderDialog item={order} onClose={closeOrder} />
    </Ctx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  In-browser magazine reader — 21 pages of Issue 01                  */
/* ------------------------------------------------------------------ */
const pageSrc = (n: number) =>
  `/pages/p-${String(n).padStart(2, "0")}.jpg`;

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

  // warm the next page while the reader is open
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

/* ------------------------------------------------------------------ */
/*  Order sheet — writes a row to Postgres, prints a reference         */
/* ------------------------------------------------------------------ */
type Receipt = { reference: string; item: string; total: number | null };

function OrderDialog({
  item,
  onClose,
}: {
  item: OrderItem | null;
  onClose: () => void;
}) {
  const [size, setSize] = useState("M");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const isTee = item?.kind === "merch";

  useEffect(() => {
    if (item) {
      setReceipt(null);
      setError("");
      setBusy(false);
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item: item.name,
          kind: item.kind,
          price: item.price,
          size: isTee ? size : null,
          customer: name,
          contact,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Something went wrong.");
      setReceipt({
        reference: data.reference,
        item: data.item,
        total: data.total,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (!item) return null;

  return (
    <div
      className="overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Place an order">
        <button type="button" className="close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        {receipt ? (
          <>
            <div className="kicker">
              <span>✓</span>Order logged
            </div>
            <h3>{receipt.item}</h3>
            <div className="receipt">
              <div className="note">Your reference</div>
              <div className="ref">{receipt.reference}</div>
              <div className="note" style={{ marginTop: 8 }}>
                {receipt.total === null
                  ? "Priced on confirmation"
                  : `KES ${receipt.total.toLocaleString()}`}
              </div>
            </div>
            <p className="note" style={{ marginTop: 16 }}>
              Pay by M-Pesa to <strong style={{ color: "var(--text)" }}>Pochi la Biashara 0724468750</strong>,
              then reply to <strong style={{ color: "var(--text)" }}>kioomtaani@gmail.com</strong> quoting{" "}
              <strong style={{ color: "var(--text)" }}>{receipt.reference}</strong>. Art files are sent
              after payment.
            </p>
            <div className="form-actions" style={{ marginTop: 18 }}>
              <a
                className="btn"
                href={`mailto:kioomtaani@gmail.com?subject=${encodeURIComponent(
                  `Kioo Mtaani order ${receipt.reference}`,
                )}&body=${encodeURIComponent(
                  `Reference: ${receipt.reference}\nItem: ${receipt.item}\n`,
                )}`}
              >
                Email my confirmation
              </a>
              <button type="button" className="btn alt" onClick={onClose}>
                Done
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="kicker">
              <span>{isTee ? "Merch" : "Art"}</span>Place an order
            </div>
            <h3>{item.name}</h3>
            <p className="meta">Kioo Mtaani · Issue 01 · Leo Zypherix</p>
            <p className="amount">KES {item.price.toLocaleString()}</p>

            <form className="form" onSubmit={submit}>
              {isTee && (
                <div className="field">
                  <label htmlFor="ord-size">Tee size</label>
                  <select id="ord-size" value={size} onChange={(e) => setSize(e.target.value)}>
                    {SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="form-row two">
                <div className="field">
                  <label htmlFor="ord-name">Your name</label>
                  <input
                    id="ord-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Achieng Otieno"
                    autoComplete="name"
                  />
                </div>
                <div className="field">
                  <label htmlFor="ord-contact">Phone or email</label>
                  <input
                    id="ord-contact"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="07XX XXX XXX"
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="ord-note">Note (optional)</label>
                <textarea
                  id="ord-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Delivery within Nairobi, pickup at Ngara…"
                />
              </div>
              {error && <p className="form-status err">{error}</p>}
              <div className="form-actions">
                <button className="btn" type="submit" disabled={busy}>
                  {busy ? "Sending…" : "Place order"}
                </button>
                <span className="form-status">No payment taken here.</span>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
