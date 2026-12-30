"use client";
/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const start = { zoom: 1, turn: 0, x: 0, y: 0 };
const button = "rounded-full border border-line px-4 py-2 disabled:opacity-50";

export function Photo({ id, url }: { id: string; url?: string }) {
  const [image, setImage] = useState<ImageBitmap>();
  const [view, setView] = useState(start);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!image || !context) return;
    const sideways = view.turn % 180 !== 0;
    const cover = Math.max(800 / (sideways ? image.height : image.width), 600 / (sideways ? image.width : image.height));
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = "#141414";
    context.fillRect(0, 0, 800, 600);
    context.translate(400 + view.x * 4, 300 + view.y * 3);
    context.rotate((view.turn * Math.PI) / 180);
    context.scale(cover * view.zoom, cover * view.zoom);
    context.drawImage(image, -image.width / 2, -image.height / 2);
  }, [image, view]);

  async function send(method: "POST" | "DELETE", body?: FormData) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/admin/menu/${id}/image`, { method, body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setImage(undefined);
      setMessage(method === "POST" ? "Photo saved" : "Photo removed");
      router.refresh();
    } catch (e) { setMessage((e as Error).message); }
    setBusy(false);
  }

  const slider = (label: string, key: "zoom" | "x" | "y", min: number, max: number, step: number) => (
    <label className="flex items-center gap-2">{label}<input type="range" min={min} max={max} step={step} value={view[key]} onChange={(e) => setView({ ...view, [key]: Number(e.target.value) })} /></label>
  );

  return (
    <div className="mt-4 border-t border-line pt-3">
      {!image && url && <img src={url} alt="Current photo" className="mb-3 w-48 rounded-lg" />}
      <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose photo" onChange={async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (file.size > 8 * 1024 * 1024) return setMessage("Choose a photo under 8 MB");
        try { setImage(await createImageBitmap(file)); setView(start); setMessage(""); } catch { setMessage("That file isn’t a readable photo"); }
      }} />
      {image && (
        <>
          <canvas ref={canvas} width={800} height={600} aria-label="Photo preview" className="mt-3 w-full max-w-sm rounded-lg border border-gold" />
          <div className="mt-2 flex flex-wrap items-center gap-4">
            {slider("Zoom", "zoom", 1, 3, 0.05)}
            {slider("Left or right", "x", -100, 100, 1)}
            {slider("Up or down", "y", -100, 100, 1)}
            <button type="button" onClick={() => setView({ ...view, turn: (view.turn + 90) % 360 })} className={button}>Rotate</button>
            <button type="button" onClick={() => setView(start)} className={button}>Reset</button>
            <button type="button" disabled={busy} className="rounded-full bg-gold px-5 py-2 font-semibold text-bg disabled:opacity-50"
              onClick={() => canvas.current?.toBlob((blob) => { if (!blob) return; const body = new FormData(); body.set("file", blob, "photo.jpg"); void send("POST", body); }, "image/jpeg", 0.85)}>
              {busy ? "Uploading…" : "Upload photo"}
            </button>
          </div>
        </>
      )}
      {url && !image && <button type="button" disabled={busy} onClick={() => send("DELETE")} className={`${button} ml-3`}>Remove photo</button>}
      <p role="status" className="text-gold-light">{message}</p>
    </div>
  );
}
