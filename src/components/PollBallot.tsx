"use client";

import { useState } from "react";
import {
  PRESIDENTIAL,
  RACE_LABEL,
  canonicalPresident,
  normalizeName,
  type Constituency,
  type County,
  type MeState,
  type PollResults,
  type RaceKey,
} from "@/lib/poll";

type Pick = { mode: "none" | "list" | "write"; list: string | null; text: string };
type Picks = Record<RaceKey, Pick>;
type Option = { name: string; sub?: string };

const EMPTY: Pick = { mode: "none", list: null, text: "" };
const ORDER: RaceKey[] = ["president", "governor", "senator", "mp"];

/** What the person chose for a race, or null for "not sure yet". */
function valueOf(p: Pick): string | null {
  if (p.mode === "list") return p.list;
  if (p.mode === "write") return p.text.trim() || null;
  return null;
}

function RaceBlock({
  title,
  hint,
  options,
  pick,
  error,
  onChange,
}: {
  title: string;
  hint: string;
  options: Option[];
  pick: Pick;
  error?: string;
  onChange: (p: Pick) => void;
}) {
  return (
    <fieldset className="race">
      <legend>
        <span className="race-title">{title}</span>
        <span className="race-hint">{hint}</span>
      </legend>

      <div className="chip-row" role="radiogroup" aria-label={title}>
        {options.map((o) => {
          const on = pick.mode === "list" && pick.list === o.name;
          return (
            <button
              key={o.name}
              type="button"
              role="radio"
              aria-checked={on}
              className={`opt${on ? " on" : ""}`}
              onClick={() => onChange({ mode: "list", list: o.name, text: pick.text })}
            >
              {o.name}
              {o.sub && <small>{o.sub}</small>}
            </button>
          );
        })}

        <button
          type="button"
          role="radio"
          aria-checked={pick.mode === "write"}
          className={`opt alt${pick.mode === "write" ? " on" : ""}`}
          onClick={() => onChange({ ...pick, mode: "write" })}
        >
          Someone else…
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={pick.mode === "none"}
          className={`opt alt${pick.mode === "none" ? " on" : ""}`}
          onClick={() => onChange({ ...pick, mode: "none" })}
        >
          Not sure yet
        </button>
      </div>

      {pick.mode === "write" && (
        <div className="field race-write">
          <label htmlFor={`w-${title}`}>Write their first and last name</label>
          <input
            id={`w-${title}`}
            value={pick.text}
            maxLength={48}
            autoComplete="off"
            placeholder="e.g. Jane Wanjiku"
            onChange={(e) => onChange({ ...pick, text: e.target.value })}
          />
        </div>
      )}
      {error && (
        <p className="form-status err" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function PollBallot({
  constituency,
  county,
  results,
  me,
  onVoted,
}: {
  constituency: Constituency;
  county: County;
  results: PollResults | null;
  me: MeState | null;
  onVoted: (m: MeState) => void;
}) {
  const [picks, setPicks] = useState<Picks>({
    mp: EMPTY,
    senator: EMPTY,
    governor: EMPTY,
    president: EMPTY,
  });
  const [stage, setStage] = useState<"edit" | "review">("edit");
  const [errors, setErrors] = useState<Partial<Record<RaceKey, string>>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  /* ---- already voted from this device: the ballot is locked ---- */
  if (me?.voted) {
    const here = me.constituency?.id === constituency.id;
    return (
      <div className="ballot locked">
        <div className="kicker">
          <span>✓</span>Your vote is in
        </div>
        <h3>
          You voted from {me.constituency?.name}, {me.county?.name}
        </h3>
        <p className="note" style={{ margin: "6px 0 12px" }}>
          Each person can choose one place only, so this ballot is locked
          {here ? "" : " — you are just looking at another area"}. Explore the map to see how everywhere
          else is polling.
        </p>
        {me.picks && (
          <ul className="picks">
            {ORDER.map((r) => (
              <li key={r}>
                <span>{RACE_LABEL[r]}</span>
                <strong>{me.picks?.[r] ?? "Not sure yet"}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (me && !me.enabled) {
    return (
      <div className="ballot locked">
        <h3>The poll is not switched on yet</h3>
        <p className="note">You can still explore the map. Voting opens as soon as the site owner connects the database.</p>
      </div>
    );
  }

  /* ---- options come from live results, so write-ins people agree on appear ---- */
  const fresh = results?.area?.constituency?.id === constituency.id;
  const names = (r: { rows: { name: string }[] } | null | undefined): Option[] =>
    fresh && r ? r.rows.map((x) => ({ name: x.name })) : [];

  const options: Record<RaceKey, Option[]> = {
    president:
      results?.president.rows.map((r) => ({ name: r.name, sub: r.party })) ??
      PRESIDENTIAL.map((p) => ({ name: p.name, sub: p.party })),
    governor: names(results?.governor),
    senator: names(results?.senator),
    mp: names(results?.mp),
  };

  const setPick = (race: RaceKey, p: Pick) => {
    setPicks((cur) => ({ ...cur, [race]: p }));
    setErrors((cur) => ({ ...cur, [race]: undefined }));
    setFormError("");
  };

  // Pure: works out each race's final value and any problems. No state is set
  // here, so it is safe to call while rendering the review step.
  const compute = () => {
    const values = {} as Record<RaceKey, string | null>;
    const errs: Partial<Record<RaceKey, string>> = {};
    for (const race of ORDER) {
      const v = valueOf(picks[race]);
      if (v === null) {
        values[race] = null;
      } else if (picks[race].mode === "write") {
        const norm = race === "president" ? canonicalPresident(v) : normalizeName(v);
        if (!norm) errs[race] = "Please write a first and last name, using letters only.";
        values[race] = norm;
      } else {
        values[race] = v;
      }
    }
    return { values, errs };
  };

  const finalValues = (): { values: Record<RaceKey, string | null>; ok: boolean } => {
    const { values, errs } = compute();
    setErrors(errs);
    if (Object.keys(errs).length) return { values, ok: false };
    if (!Object.values(values).some(Boolean)) {
      setFormError("Choose at least one person to support, or leave this page.");
      return { values, ok: false };
    }
    return { values, ok: true };
  };

  const review = () => {
    const { ok } = finalValues();
    if (ok) setStage("review");
  };

  const submit = async () => {
    const { values, ok } = finalValues();
    if (!ok) {
      setStage("edit");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const res = await fetch("/api/poll/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constituency: constituency.id, ...values }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(json?.error || "Something went wrong.");
        setStage("edit");
        if (res.status === 409) {
          // Already voted from this device — pull the real state so the UI locks.
          const s = await fetch("/api/poll/state", { cache: "no-store" }).then((r) => r.json());
          onVoted(s);
        }
        return;
      }
      onVoted({
        enabled: true,
        voted: true,
        county: json.county,
        constituency: json.constituency,
        picks: json.picks,
      });
    } catch {
      setFormError("Could not reach the server. Check your connection and try again.");
      setStage("edit");
    } finally {
      setBusy(false);
    }
  };

  /* ---- review step ---- */
  if (stage === "review") {
    const { values } = compute();
    return (
      <div className="ballot">
        <div className="kicker">
          <span>Check</span>Your choices
        </div>
        <h3>
          Voting from {constituency.name}, {county.name}
        </h3>
        <ul className="picks">
          {ORDER.map((r) => (
            <li key={r}>
              <span>{RACE_LABEL[r]}</span>
              <strong>{values[r] ?? "Not sure yet"}</strong>
            </li>
          ))}
        </ul>
        <p className="warn">
          You can only vote <strong>once</strong>, from <strong>one place</strong>. After you confirm, it
          cannot be changed.
        </p>
        {formError && <p className="form-status err">{formError}</p>}
        <div className="form-actions">
          <button className="btn" onClick={submit} disabled={busy}>
            {busy ? "Saving…" : `Confirm my vote from ${constituency.name}`}
          </button>
          <button className="btn alt" onClick={() => setStage("edit")} disabled={busy}>
            Go back
          </button>
        </div>
      </div>
    );
  }

  /* ---- the ballot ---- */
  return (
    <div className="ballot">
      <div className="kicker">
        <span>Your ballot</span>
        {constituency.name} · {county.name}
      </div>
      <h3>Who do you support in 2027?</h3>
      <p className="note" style={{ margin: "4px 0 16px" }}>
        Choose someone for each race, or leave it on “Not sure yet”. One response per person.
      </p>

      <RaceBlock
        title="President"
        hint="Kenya"
        options={options.president}
        pick={picks.president}
        error={errors.president}
        onChange={(p) => setPick("president", p)}
      />
      <RaceBlock
        title="Governor"
        hint={county.name}
        options={options.governor}
        pick={picks.governor}
        error={errors.governor}
        onChange={(p) => setPick("governor", p)}
      />
      <RaceBlock
        title="Senator"
        hint={county.name}
        options={options.senator}
        pick={picks.senator}
        error={errors.senator}
        onChange={(p) => setPick("senator", p)}
      />
      <RaceBlock
        title="Member of Parliament"
        hint={constituency.name}
        options={options.mp}
        pick={picks.mp}
        error={errors.mp}
        onChange={(p) => setPick("mp", p)}
      />

      {/* Honeypot */}
      <div className="hp" aria-hidden="true">
        <input tabIndex={-1} autoComplete="off" name="website" />
      </div>

      {formError && (
        <p className="form-status err" role="alert">
          {formError}
        </p>
      )}
      <div className="form-actions">
        <button className="btn" onClick={review}>
          Review my vote
        </button>
        <span className="form-status">Nothing is sent until you confirm.</span>
      </div>
    </div>
  );
}
