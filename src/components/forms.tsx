"use client";

import { useState } from "react";
import { SIZES } from "@/lib/site";

type Status = { kind: "" | "ok" | "err"; msg: string };

/* ------------------------------------------------------------------ */
/*  05 · Order — logs a custom request against the order table         */
/* ------------------------------------------------------------------ */
export function OrderForm() {
  const [status, setStatus] = useState<Status>({ kind: "", msg: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setBusy(true);
    setStatus({ kind: "", msg: "" });
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, kind: "custom", price: null }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not send that.");
      setStatus({
        kind: "ok",
        msg: `Logged as ${json.reference}. Quote it when you pay by M-Pesa.`,
      });
      form.reset();
    } catch (err) {
      setStatus({
        kind: "err",
        msg: err instanceof Error ? err.message : "Could not send that.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="kicker" style={{ marginTop: 8 }}>
        <span>05a</span>Send an order
      </div>
      <div className="field">
        <label htmlFor="c-item">What do you want?</label>
        <input
          id="c-item"
          name="item"
          required
          placeholder="2 × Crown of Gold Tee (L) + Chrome Doberman tee"
        />
      </div>
      <div className="form-row two">
        <div className="field">
          <label htmlFor="c-name">Your name</label>
          <input id="c-name" name="customer" required placeholder="Achieng Otieno" autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="c-contact">Phone or email</label>
          <input
            id="c-contact"
            name="contact"
            required
            placeholder="07XX XXX XXX"
            autoComplete="email"
          />
        </div>
      </div>
      <div className="form-row two">
        <div className="field">
          <label htmlFor="c-size">Tee size</label>
          <select id="c-size" name="size" defaultValue="M">
            <option value="">Not applicable</option>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="c-note">Delivery / pickup</label>
          <input id="c-note" name="note" placeholder="Ngara, Saturday afternoon" />
        </div>
      </div>
      {status.msg && <p className={`form-status ${status.kind}`}>{status.msg}</p>}
      <div className="form-actions">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Sending…" : "Log my order"}
        </button>
        <span className="form-status">You’ll get a reference to quote on M-Pesa.</span>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/*  06 · Contact                                                       */
/* ------------------------------------------------------------------ */
export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "", msg: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setBusy(true);
    setStatus({ kind: "", msg: "" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not send that.");
      setStatus({ kind: "ok", msg: "Received — asante. We’ll get back to you." });
      form.reset();
    } catch (err) {
      setStatus({
        kind: "err",
        msg: err instanceof Error ? err.message : "Could not send that.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="kicker" style={{ marginTop: 8 }}>
        <span>06a</span>Send a message
      </div>
      <div className="form-row two">
        <div className="field">
          <label htmlFor="m-name">Your name</label>
          <input id="m-name" name="name" required placeholder="Baraka Mwangi" autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="m-contact">Phone or email</label>
          <input
            id="m-contact"
            name="contact"
            required
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="m-body">Message</label>
        <textarea
          id="m-body"
          name="body"
          required
          placeholder="Stockists, collaborations, a story from your mtaa…"
        />
      </div>
      {status.msg && <p className={`form-status ${status.kind}`}>{status.msg}</p>}
      <div className="form-actions">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Sending…" : "Send message"}
        </button>
        <span className="form-status">Or email kioomtaani@gmail.com</span>
      </div>
    </form>
  );
}
