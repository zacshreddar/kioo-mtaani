"use client";

import { useEffect, useMemo, useState } from "react";

type State =
  | { kind: "idle" }
  | { kind: "busy"; step: string }
  | { kind: "ok" }
  | { kind: "err"; msg: string };

type Decoded = { src: CanvasImageSource; w: number; h: number; done: () => void };

async function decode(file: File): Promise<Decoded> {
  if ("createImageBitmap" in window) {
    try {
      // "from-image" applies the camera's rotation so portraits stay upright.
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { src: bmp, w: bmp.width, h: bmp.height, done: () => bmp.close() };
    } catch {
      /* fall back to an <img> below */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode"));
      el.src = url;
    });
    return { src: img, w: img.naturalWidth, h: img.naturalHeight, done: () => {} };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Shrinks the photo to at most 1400px and re-encodes it as JPEG. That keeps the
 * upload small on mobile data, and — because a canvas re-encode drops all
 * metadata — it also strips the GPS location phones embed in every photo.
 */
async function toJpeg(file: File): Promise<Blob> {
  const img = await decode(file);
  try {
    const scale = Math.min(1, 1400 / Math.max(img.w, img.h));
    const w = Math.max(1, Math.round(img.w * scale));
    const h = Math.max(1, Math.round(img.h * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.fillStyle = "#fff"; // transparent PNGs would otherwise turn black
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img.src, 0, 0, w, h);

    const encode = (q: number) =>
      new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", q));
    let blob = await encode(0.82);
    if (blob && blob.size > 2_000_000) blob = await encode(0.6);
    if (!blob) throw new Error("encode");
    return blob;
  } finally {
    img.done();
  }
}

export function PhotoUpload({ unlocked, puzzle }: { unlocked: boolean; puzzle: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (!unlocked) {
    return (
      <div className="upload upload--locked">
        <div className="kicker">
          <span>Locked</span>Photos of the week
        </div>
        <p style={{ margin: "6px 0 0" }}>
          Finish the puzzle to unlock photo upload. Your photo could be on the
          homepage slideshow this week.
        </p>
      </div>
    );
  }

  if (state.kind === "ok") {
    return (
      <div className="upload upload--ok" role="status">
        <strong>Asante! Your photo is in. 📸</strong>
        <p style={{ margin: "8px 0 14px" }}>
          We look at every photo before it goes up. If it is chosen, it will
          appear in <a href="/#photos">Photos of the week</a>.
        </p>
        <button
          type="button"
          className="btn alt sm"
          onClick={() => {
            setFile(null);
            setState({ kind: "idle" });
          }}
        >
          Send another
        </button>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setState({ kind: "err", msg: "That file is not a picture." });
      return;
    }
    if (file.size > 30_000_000) {
      setState({ kind: "err", msg: "That photo is huge — please pick one under 30 MB." });
      return;
    }

    const fields = new FormData(form);
    try {
      setState({ kind: "busy", step: "Getting your photo ready…" });
      const blob = await toJpeg(file);

      const body = new FormData();
      body.append("file", blob, "photo.jpg");
      body.append("author", String(fields.get("author") ?? ""));
      body.append("caption", String(fields.get("caption") ?? ""));
      body.append("consent", fields.get("consent") ? "yes" : "");
      body.append("website", String(fields.get("website") ?? ""));
      body.append("puzzle", puzzle);

      setState({ kind: "busy", step: "Sending…" });
      const res = await fetch("/api/photos", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Upload failed.");

      form.reset();
      setState({ kind: "ok" });
    } catch (err) {
      setState({
        kind: "err",
        msg:
          err instanceof Error && err.message !== "decode" && err.message !== "canvas" && err.message !== "encode"
            ? err.message
            : "We could not read that photo. Try a JPEG or PNG.",
      });
    }
  }

  const busy = state.kind === "busy";

  return (
    <form className="upload" onSubmit={submit}>
      <div className="kicker">
        <span>Unlocked</span>You did it — send your photo
      </div>
      <p style={{ margin: "6px 0 14px" }}>
        Share a photo of your mtaa, your day or your crew. We feature the best
        ones in Photos of the week.
      </p>

      <div className="field">
        <label htmlFor="up-file">Your photo</label>
        <input
          id="up-file"
          type="file"
          accept="image/*"
          required
          disabled={busy}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            if (state.kind === "err") setState({ kind: "idle" });
          }}
        />
      </div>

      {preview && (
        <div className="upload-preview">
          <img src={preview} alt="Preview of the photo you chose" />
        </div>
      )}

      <div className="form-row two">
        <div className="field">
          <label htmlFor="up-author">Your name (optional)</label>
          <input id="up-author" name="author" maxLength={40} placeholder="Shown under your photo" autoComplete="name" disabled={busy} />
        </div>
        <div className="field">
          <label htmlFor="up-caption">Caption (optional)</label>
          <input id="up-caption" name="caption" maxLength={140} placeholder="Sunday in Kibra" disabled={busy} />
        </div>
      </div>

      <div className="hp" aria-hidden="true">
        <label htmlFor="up-web">Website</label>
        <input id="up-web" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="check">
        <input type="checkbox" name="consent" required disabled={busy} />
        <span>
          This photo is mine to share, and I am happy for Kioo Mtaani to show it
          on the website.
        </span>
      </label>

      {state.kind === "err" && (
        <p className="form-status err" role="alert">
          {state.msg}
        </p>
      )}

      <div className="form-actions">
        <button className="btn" type="submit" disabled={busy || !file}>
          {state.kind === "busy" ? state.step : "Send my photo"}
        </button>
        <span className="form-status">Location data is removed from your photo.</span>
      </div>
    </form>
  );
}
