"use client";

import { useState } from "react";
import { messageMailto, SITE } from "@/lib/site";

/** Contact — hands the message to the visitor's own email app. */
export function ContactForm() {
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<
      string,
      string
    >;
    window.location.href = messageMailto({
      name: data.name,
      contact: data.contact,
      body: data.body,
    });
    setSent(true);
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="form-row two">
        <div className="field">
          <label htmlFor="m-name">Your name</label>
          <input id="m-name" name="name" required placeholder="Baraka Mwangi" autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="m-contact">Phone or email</label>
          <input id="m-contact" name="contact" required placeholder="you@example.com" autoComplete="email" />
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
      {sent && (
        <p className="form-status ok">
          Your email app should have opened — or write straight to {SITE.email}.
        </p>
      )}
      <div className="form-actions">
        <button className="btn" type="submit">
          Send message
        </button>
        <span className="form-status">Goes to {SITE.email}</span>
      </div>
    </form>
  );
}
