"use client";

import { useCallback, useEffect, useState } from "react";

type AdminPhoto = {
  id: number;
  author: string | null;
  caption: string | null;
  puzzle: string | null;
  status: string;
  bytes: number;
  createdAt: string;
  approvedAt: string | null;
};

type AdminSupporter = {
  id: number;
  name: string | null;
  email: string;
  code: string;
  createdAt: string;
};

const KEY = "kioo-admin-key";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Photos are private until approved, so previews are fetched with the key. */
function Thumb({ id, adminKey }: { id: number; adminKey: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let made: string | null = null;
    fetch(`/api/photos/${id}`, { headers: { "x-admin-key": adminKey } })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error("no image"))))
      .then((b) => {
        if (cancelled) return;
        made = URL.createObjectURL(b);
        setUrl(made);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, [id, adminKey]);

  return url ? <img src={url} alt="" /> : <div className="admin-thumb-ph">…</div>;
}

export function AdminPanel() {
  const [key, setKey] = useState("");
  const [authed, setAuthed] = useState(false);
  const [photos, setPhotos] = useState<AdminPhoto[]>([]);
  const [supporters, setSupporters] = useState<AdminSupporter[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (k: string) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/overview", { headers: { "x-admin-key": k } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Could not load.");
      setPhotos(json.photos);
      setSupporters(json.supporters);
      setAuthed(true);
      try {
        sessionStorage.setItem(KEY, k);
      } catch {
        /* ignore */
      }
    } catch (err) {
      setAuthed(false);
      setError(err instanceof Error ? err.message : "Could not load.");
      try {
        sessionStorage.removeItem(KEY);
      } catch {
        /* ignore */
      }
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    let saved = "";
    try {
      saved = sessionStorage.getItem(KEY) ?? "";
    } catch {
      /* ignore */
    }
    if (saved) {
      setKey(saved);
      void load(saved);
    }
  }, [load]);

  async function setStatus(id: number, status: string) {
    const res = await fetch(`/api/admin/photos/${id}`, {
      method: "PATCH",
      headers: { "x-admin-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setPhotos((ps) =>
        ps.map((p) =>
          p.id === id
            ? { ...p, status, approvedAt: status === "approved" ? new Date().toISOString() : null }
            : p,
        ),
      );
    } else {
      setError("Could not update that photo.");
    }
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this photo for good?")) return;
    const res = await fetch(`/api/admin/photos/${id}`, {
      method: "DELETE",
      headers: { "x-admin-key": key },
    });
    if (res.ok) setPhotos((ps) => ps.filter((p) => p.id !== id));
    else setError("Could not delete that photo.");
  }

  if (!authed) {
    return (
      <div className="admin-card">
        <div className="kicker">
          <span>Admin</span>Kioo Mtaani
        </div>
        <h2>Sign in</h2>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            void load(key.trim());
          }}
        >
          <div className="field">
            <label htmlFor="ak">Admin key</label>
            <input
              id="ak"
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          {error && <p className="form-status err">{error}</p>}
          <div className="form-actions">
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Checking…" : "Open"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const groups: { title: string; status: string }[] = [
    { title: "Waiting for review", status: "pending" },
    { title: "Showing in the slideshow", status: "approved" },
    { title: "Rejected", status: "rejected" },
  ];

  return (
    <div className="admin-wrap">
      <div className="admin-top">
        <div>
          <div className="kicker">
            <span>Admin</span>Kioo Mtaani
          </div>
          <h2>Photos &amp; supporters</h2>
        </div>
        <div className="form-actions">
          <button className="btn alt sm" onClick={() => void load(key)} disabled={busy}>
            Refresh
          </button>
          <a className="btn alt sm" href="/">
            View site
          </a>
        </div>
      </div>

      {error && <p className="form-status err">{error}</p>}

      {groups.map((g) => {
        const list = photos.filter((p) => p.status === g.status);
        return (
          <section key={g.status} className="admin-group">
            <h3>
              {g.title} <span className="note">({list.length})</span>
            </h3>
            {list.length === 0 ? (
              <p className="note">Nothing here.</p>
            ) : (
              <div className="admin-photos">
                {list.map((p) => (
                  <div className="admin-photo" key={p.id}>
                    <div className="admin-thumb">
                      <Thumb id={p.id} adminKey={key} />
                    </div>
                    <div className="admin-meta">
                      <strong>{p.caption || "(no caption)"}</strong>
                      <span>{p.author || "Anonymous"}</span>
                      <span className="note">
                        {p.puzzle ? `${p.puzzle} · ` : ""}
                        {when(p.createdAt)} · {Math.round(p.bytes / 1024)} KB
                      </span>
                    </div>
                    <div className="admin-actions">
                      {p.status !== "approved" && (
                        <button className="btn sm" onClick={() => setStatus(p.id, "approved")}>
                          Feature
                        </button>
                      )}
                      {p.status === "approved" && (
                        <button className="btn alt sm" onClick={() => setStatus(p.id, "pending")}>
                          Take down
                        </button>
                      )}
                      {p.status === "pending" && (
                        <button className="btn alt sm" onClick={() => setStatus(p.id, "rejected")}>
                          Reject
                        </button>
                      )}
                      <button className="btn alt sm" onClick={() => remove(p.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}

      <section className="admin-group">
        <h3>
          Supporters <span className="note">(latest {supporters.length})</span>
        </h3>
        <p className="note">
          Check each code against your Pochi la Biashara statement. A supporter
          already got their thank-you email.
        </p>
        {supporters.length === 0 ? (
          <p className="note">No one yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>M-Pesa code</th>
                </tr>
              </thead>
              <tbody>
                {supporters.map((s) => (
                  <tr key={s.id}>
                    <td>{when(s.createdAt)}</td>
                    <td>{s.name || "—"}</td>
                    <td>{s.email}</td>
                    <td className="mono">{s.code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AdminPoll adminKey={key} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  2027 poll — tidy the written-in names                               */
/* ------------------------------------------------------------------ */
type PollAdmin = { total: number; races: Record<string, { name: string; n: number }[]> };

const RACE_TITLE: Record<string, string> = {
  president: "President",
  governor: "Governor",
  senator: "Senator",
  mp: "MP",
};

function AdminPoll({ adminKey }: { adminKey: string }) {
  const [data, setData] = useState<PollAdmin | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/poll", { headers: { "x-admin-key": adminKey } });
    const json = await res.json().catch(() => ({}));
    if (res.ok) setData(json);
    else setMsg(json?.error || "Could not load the poll.");
  }, [adminKey]);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(action: "rename" | "clear", race: string, from: string) {
    let to: string | undefined;
    if (action === "rename") {
      to = window.prompt(`Merge "${from}" into which name? (first and last name)`, from) ?? undefined;
      if (!to) return;
    } else if (
      !window.confirm(`Remove "${from}" from the ${RACE_TITLE[race]} race? Those voters become "not sure yet".`)
    ) {
      return;
    }
    const res = await fetch("/api/admin/poll", {
      method: "POST",
      headers: { "x-admin-key": adminKey, "Content-Type": "application/json" },
      body: JSON.stringify({ action, race, from, to }),
    });
    const json = await res.json().catch(() => ({}));
    setMsg(res.ok ? `Updated ${json.changed} vote(s).` : json?.error || "Could not update that.");
    if (res.ok) void load();
  }

  return (
    <section className="admin-group">
      <h3>
        2027 poll <span className="note">({data ? data.total : "…"} responses)</span>
      </h3>
      <p className="note">
        Voters write in MP, Senator and Governor names. Merge misspellings into one name, or remove
        anything that should not be there. Names written by fewer than 2 people are never shown
        publicly.
      </p>
      {msg && <p className="form-status">{msg}</p>}
      {data &&
        Object.entries(data.races).map(([race, rows]) => (
          <details key={race} className="admin-details">
            <summary>
              {RACE_TITLE[race]} <span className="note">({rows.length} names)</span>
            </summary>
            {rows.length === 0 ? (
              <p className="note">No names yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.name}>
                        <td>{r.name}</td>
                        <td>{r.n}</td>
                        <td>
                          <button className="btn alt sm" onClick={() => act("rename", race, r.name)}>
                            Merge / rename
                          </button>{" "}
                          <button className="btn alt sm" onClick={() => act("clear", race, r.name)}>
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </details>
        ))}
    </section>
  );
}
