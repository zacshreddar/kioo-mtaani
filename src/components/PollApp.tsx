"use client";

import { useEffect, useMemo, useState } from "react";
import { KenyaMap, type GeoPaths, type MapHover } from "@/components/KenyaMap";
import { PollBallot } from "@/components/PollBallot";
import { PollResultsPanel } from "@/components/PollResults";
import {
  COUNTIES,
  CONSTITUENCIES,
  constituenciesOf,
  getConstituency,
  getCounty,
  presidentColor,
  type MeState,
  type PollResults,
  type PollSummary,
} from "@/lib/poll";

const BASE = [35, 35, 35];
const HOT = [209, 10, 10];

/** Dark grey -> red as responses grow (square-root so small counts still show). */
function ramp(n: number, max: number) {
  if (n <= 0) return "#232323";
  const t = 0.28 + 0.72 * Math.sqrt(n / Math.max(1, max));
  return `rgb(${BASE.map((b, i) => Math.round(b + (HOT[i] - b) * t)).join(",")})`;
}

type Mode = "responses" | "leader";

export function PollApp() {
  const [geo, setGeo] = useState<GeoPaths | null>(null);
  const [geoFailed, setGeoFailed] = useState(false);
  const [countyId, setCountyId] = useState<string | null>(null);
  const [constId, setConstId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("responses");
  const [hover, setHover] = useState<MapHover>(null);
  const [summary, setSummary] = useState<PollSummary | null>(null);
  const [results, setResults] = useState<PollResults | null>(null);
  const [loadingResults, setLoadingResults] = useState(true);
  const [me, setMe] = useState<MeState | null>(null);
  const [tick, setTick] = useState(0);
  const [flash, setFlash] = useState("");

  /* The map outlines are ~500 KB, so they load only on this page. */
  useEffect(() => {
    let alive = true;
    import("@/data/kenya-paths.json")
      .then((m) => alive && setGeo(m.default as unknown as GeoPaths))
      .catch(() => alive && setGeoFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  /* Has this device voted? If so, open the map on its place and lock the ballot. */
  useEffect(() => {
    fetch("/api/poll/state", { cache: "no-store" })
      .then((r) => r.json())
      .then((s: MeState) => {
        setMe(s);
        if (s.voted && s.county && s.constituency) {
          setCountyId((cur) => cur ?? s.county!.id);
          setConstId((cur) => cur ?? s.constituency!.id);
        }
      })
      .catch(() => setMe({ enabled: true, voted: false }));
  }, []);

  /* Map colours. */
  useEffect(() => {
    const ctl = new AbortController();
    fetch(`/api/poll/summary${tick ? `?t=${Date.now()}` : ""}`, { signal: ctl.signal })
      .then((r) => r.json())
      .then((j) => setSummary(j.enabled === false || j.error ? null : j))
      .catch(() => {});
    return () => ctl.abort();
  }, [tick]);

  /* The results matrix follows the chosen area. */
  useEffect(() => {
    const ctl = new AbortController();
    setLoadingResults(true);
    const q = new URLSearchParams();
    if (constId) q.set("constituency", constId);
    else if (countyId) q.set("county", countyId);
    if (tick) q.set("t", String(Date.now()));
    fetch(`/api/poll/results?${q}`, { signal: ctl.signal })
      .then((r) => r.json())
      .then((j) => {
        setResults(j.enabled ? j : null);
        setLoadingResults(false);
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setLoadingResults(false);
      });
    return () => ctl.abort();
  }, [constId, countyId, tick]);

  /* Keep the numbers fresh while the page is open. */
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") setTick((x) => x + 1);
    }, 60_000);
    return () => clearInterval(t);
  }, []);

  const county = countyId ? getCounty(countyId) : undefined;
  const constituency = constId ? getConstituency(constId) : undefined;
  const localConstituencies = useMemo(
    () => (countyId ? constituenciesOf(countyId) : []),
    [countyId],
  );

  const chooseCounty = (id: string | null) => {
    setCountyId(id);
    setConstId(null);
  };
  const chooseConstituency = (id: string) => {
    const c = getConstituency(id);
    if (!c) return;
    setCountyId(c.county);
    setConstId(id);
  };

  /* ---- map colouring ---- */
  const maxCounty = useMemo(
    () => Math.max(1, ...Object.values(summary?.byCounty ?? {}).map((v) => v.n)),
    [summary],
  );
  const maxConst = useMemo(
    () => Math.max(1, ...localConstituencies.map((c) => summary?.byConstituency[c.id]?.n ?? 0)),
    [summary, localConstituencies],
  );
  const colour = (s: { n: number; lead: string | null } | undefined, max: number) => {
    if (mode === "leader") return s?.lead ? presidentColor(s.lead) : s?.n ? "#3a3a3a" : "#232323";
    return ramp(s?.n ?? 0, max);
  };
  const leadersShown = useMemo(() => {
    const set = new Set<string>();
    for (const v of Object.values(summary?.byCounty ?? {})) if (v.lead) set.add(v.lead);
    for (const c of localConstituencies) {
      const l = summary?.byConstituency[c.id]?.lead;
      if (l) set.add(l);
    }
    return [...set];
  }, [summary, localConstituencies]);

  /* ---- the line under the map ---- */
  const info = useMemo(() => {
    if (hover) {
      const s = hover.kind === "county" ? summary?.byCounty[hover.id] : summary?.byConstituency[hover.id];
      const name = hover.kind === "county" ? getCounty(hover.id)?.name : getConstituency(hover.id)?.name;
      const n = s?.n ?? 0;
      return `${name} · ${n} ${n === 1 ? "response" : "responses"}${s?.lead ? ` · leading: ${s.lead}` : ""}`;
    }
    if (constituency && county) return `${constituency.name}, ${county.name}`;
    if (county) return `Now tap your constituency in ${county.name}.`;
    return "Tap your county on the map to begin.";
  }, [hover, summary, constituency, county]);

  const onVoted = (m: MeState) => {
    setMe(m);
    setTick((x) => x + 1);
    setFlash(`Asante! Your vote from ${m.constituency?.name ?? "your constituency"} is counted.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="poll">
      {flash && (
        <p className="poll-flash" role="status">
          {flash}
        </p>
      )}

      <div className="poll-left">
        <div className="poll-controls">
          <div className="field">
            <label htmlFor="pc">County</label>
            <select id="pc" value={countyId ?? ""} onChange={(e) => chooseCounty(e.target.value || null)}>
              <option value="">Select county</option>
              {COUNTIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pk">Constituency</label>
            <select
              id="pk"
              value={constId ?? ""}
              disabled={!countyId}
              onChange={(e) => e.target.value && chooseConstituency(e.target.value)}
            >
              <option value="">{countyId ? "Select constituency" : "Pick county first"}</option>
              {localConstituencies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="poll-crumb">
          <button type="button" className="crumb" onClick={() => chooseCounty(null)} disabled={!countyId}>
            Kenya
          </button>
          {county && (
            <>
              <span aria-hidden="true">›</span>
              <button
                type="button"
                className="crumb"
                onClick={() => setConstId(null)}
                disabled={!constId}
              >
                {county.name}
              </button>
            </>
          )}
          {constituency && (
            <>
              <span aria-hidden="true">›</span>
              <span className="crumb now">{constituency.name}</span>
            </>
          )}
          <span className="poll-mode" role="group" aria-label="Colour the map by">
            <button
              type="button"
              className={mode === "responses" ? "on" : undefined}
              aria-pressed={mode === "responses"}
              onClick={() => setMode("responses")}
            >
              Responses
            </button>
            <button
              type="button"
              className={mode === "leader" ? "on" : undefined}
              aria-pressed={mode === "leader"}
              onClick={() => setMode("leader")}
            >
              Presidential leader
            </button>
          </span>
        </div>

        <div className="poll-map">
          {geo ? (
            <KenyaMap
              geo={geo}
              counties={COUNTIES}
              constituencies={CONSTITUENCIES}
              countyId={countyId}
              constituencyId={constId}
              votedId={me?.voted ? (me.constituency?.id ?? null) : null}
              fillCounty={(id) => colour(summary?.byCounty[id], maxCounty)}
              fillConstituency={(id) => colour(summary?.byConstituency[id], maxConst)}
              onCounty={(id) => chooseCounty(id)}
              onConstituency={chooseConstituency}
              onHover={setHover}
            />
          ) : (
            <div className="poll-maploading">
              {geoFailed ? "The map could not load. Use the lists above instead." : "Loading the map…"}
            </div>
          )}
        </div>

        <p className="poll-info" aria-live="polite">
          {info}
        </p>

        <div className="poll-legend">
          {mode === "responses" ? (
            <>
              <span>Fewer responses</span>
              <i className="ramp" aria-hidden="true" />
              <span>More</span>
            </>
          ) : leadersShown.length ? (
            leadersShown.map((n) => (
              <span key={n} className="lg">
                <i style={{ background: presidentColor(n) }} aria-hidden="true" />
                {n}
              </span>
            ))
          ) : (
            <span>No presidential leader anywhere yet — be the first to vote.</span>
          )}
          {me?.voted && (
            <span className="lg">
              <i className="pin" aria-hidden="true" />
              You voted here
            </span>
          )}
        </div>

        {constituency && county ? (
          <PollBallot
            key={constituency.id}
            constituency={constituency}
            county={county}
            results={results}
            me={me}
            onVoted={onVoted}
          />
        ) : (
          <div className="ballot idle">
            <h3>{county ? "Now your constituency" : "Where are you from?"}</h3>
            <p className="note" style={{ margin: 0 }}>
              {county
                ? `Tap your constituency on the map, or choose it from the list above.`
                : "Tap your county on the map — or choose it from the list — then your constituency. That is how we know which MP, Senator and Governor races you can vote in."}
            </p>
          </div>
        )}
      </div>

      <div className="poll-right">
        <PollResultsPanel results={results} loading={loadingResults} />
      </div>
    </div>
  );
}
