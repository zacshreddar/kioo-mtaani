"use client";

import { useState } from "react";

/** One tap copies the number, because typing it on a phone is where mistakes happen. */
export function CopyNumber({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Older browsers: fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* nothing else to try */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  return (
    <button type="button" className="btn alt sm" onClick={copy} aria-live="polite">
      {copied ? "Copied ✓" : "Copy number"}
    </button>
  );
}

type State =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "ok" }
  | { kind: "err"; msg: string };

/**
 * "I've paid" form. Pochi la Biashara cannot tell a website that a payment
 * happened, and M-Pesa never shares a payer's email, so the payer types both
 * their email and the confirmation code from their payment SMS.
 */
export function ThanksForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState({ kind: "busy" });

    try {
      const res = await fetch("/api/support/thanks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Something went wrong.");
      setState({ kind: "ok" });
      form.reset();
    } catch (err) {
      setState({
        kind: "err",
        msg: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  if (state.kind === "ok") {
    return (
      <div className="thanks-ok" role="status">
        <strong>Asante sana! 🙏</strong>
        <p>
          A thank-you note — with a proverb — is on its way to your inbox. If you
          do not see it in a minute, check your spam folder.
        </p>
      </div>
    );
  }

  const busy = state.kind === "busy";

  return (
    <form className="form thanks-form" onSubmit={submit}>
      <div className="kicker" style={{ marginTop: 4 }}>
        <span>Paid?</span>Get your thank-you note
      </div>
      <p className="note" style={{ margin: "0 0 4px" }}>
        Pop in your email and the confirmation code from your M-Pesa SMS, and we
        will send you a thank-you with a proverb from somewhere in the world.
      </p>

      <div className="form-row two">
        <div className="field">
          <label htmlFor="s-name">Your name (optional)</label>
          <input id="s-name" name="name" placeholder="Achieng" autoComplete="given-name" maxLength={60} />
        </div>
        <div className="field">
          <label htmlFor="s-email">Your email</label>
          <input
            id="s-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="s-code">M-Pesa confirmation code</label>
        <input
          id="s-code"
          name="code"
          required
          placeholder="e.g. QGH7A1B2CD"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={14}
          pattern="[A-Za-z0-9 ]{10,14}"
          title="10 letters and numbers, from your M-Pesa payment SMS"
          style={{ textTransform: "uppercase", letterSpacing: ".08em" }}
        />
      </div>

      {/* Honeypot — hidden from people, irresistible to bots. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="s-web">Website</label>
        <input id="s-web" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {state.kind === "err" && (
        <p className="form-status err" role="alert">
          {state.msg}
        </p>
      )}

      <div className="form-actions">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Sending…" : "Send my thank-you"}
        </button>
        <span className="form-status">We only use your email for this note.</span>
      </div>
    </form>
  );
}
