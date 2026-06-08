import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useSession } from "@/hooks/use-session";
import { useRef, useState } from "react";
import { Field, inputCls } from "./signup";
import { bumpCounter, savePendingCapture, type CapturedSignature } from "@/lib/mock-data";
import { CheckCircle2, ScanLine, Upload, X } from "lucide-react";

export const Route = createFileRoute("/capture")({
  head: () => ({ meta: [{ title: "Capture Gold Bar Data — EM-ID Gold™" }] }),
  component: () => (
    <AppShell>
      <Capture />
    </AppShell>
  ),
});

const UPLOAD_SLOTS = [
  "Surface Scan Image",
  "Microscopic Texture Image",
  "Metallic Signature Scan",
  "Manufacturing Certificate",
] as const;

function Capture() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    serialNumber: "",
    weight: "",
    purity: "999.9",
    manufacturer: user?.fullName ?? "",
  });
  const [files, setFiles] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<CapturedSignature | null>(null);

  if (user && user.role !== "manufacturer") {
    return (
      <div className="luxury-border bg-card rounded-lg p-8 text-muted-foreground">
        Only Manufacturer accounts can capture metallic signatures.
      </div>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      const captured: CapturedSignature = {
        ...form,
        files: UPLOAD_SLOTS.map((label) => ({ label, name: files[label] || "—" })),
        capturedAt: new Date().toISOString(),
      };
      savePendingCapture(captured);
      bumpCounter("signaturesCaptured");
      setProcessing(false);
      setDone(captured);
    }, 1400);
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <div className="text-xs tracking-[0.3em] uppercase text-gold">Step 1 of 3 — Manufacturer Onboarding</div>
        <h1 className="font-display text-5xl mt-2">Capture Gold Bar Data</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Collect the physical characteristics, manufacturing information, and supporting documentation required to create a permanent EM-ID identity for the gold bar.
        </p>
      </div>

      {done ? (
        <div className="luxury-border bg-card rounded-xl p-8 luxury-glow space-y-5">
          <div className="flex items-center gap-3 text-success">
            <CheckCircle2 className="h-6 w-6" />
            <div>
              <div className="font-display text-2xl">Gold Bar Data Captured Successfully</div>
              <div className="text-sm text-muted-foreground">Ready for EM-ID Generation.</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <Info label="Serial Number" value={done.serialNumber} />
            <Info label="Manufacturer" value={done.manufacturer} />
            <Info label="Weight" value={done.weight} />
            <Info label="Purity" value={done.purity} />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                setDone(null);
                setFiles({});
                setForm({ serialNumber: "", weight: "", purity: "999.9", manufacturer: user?.fullName ?? "" });
              }}
              className="luxury-border px-5 py-2.5 rounded-md hover:bg-secondary transition"
            >
              Capture Another
            </button>
            <button
              onClick={() => navigate({ to: "/generate-emid" })}
              className="bg-gold text-primary-foreground font-medium px-5 py-2.5 rounded-md hover:opacity-90 transition"
            >
              Continue → Generate EM-ID
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="luxury-border bg-card rounded-xl p-8 space-y-8">
          <section className="space-y-5">
            <SectionHeader title="Gold Bar Information" />
            <Field label="Serial Number">
              <input required value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} className={inputCls} placeholder="e.g. PAMP-2026-XX-1234" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Weight">
                <input required value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className={inputCls} placeholder="e.g. 1000 g" />
              </Field>
              <Field label="Purity">
                <input required value={form.purity} onChange={(e) => setForm({ ...form, purity: e.target.value })} className={inputCls} placeholder="e.g. 999.9" />
              </Field>
            </div>
            <Field label="Manufacturer Name">
              <input required value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} className={inputCls} />
            </Field>
          </section>

          <section className="space-y-4">
            <SectionHeader title="Data Capture" subtitle="Upload imaging and provenance assets for analysis." />
            <div className="grid sm:grid-cols-2 gap-4">
              {UPLOAD_SLOTS.map((label) => (
                <Dropzone
                  key={label}
                  label={label}
                  fileName={files[label]}
                  onFile={(name) => setFiles((f) => ({ ...f, [label]: name }))}
                  onClear={() => setFiles((f) => { const n = { ...f }; delete n[label]; return n; })}
                />
              ))}
            </div>
          </section>

          <button disabled={processing} className="w-full bg-gold text-primary-foreground font-medium py-3 rounded-md hover:opacity-90 transition disabled:opacity-60 flex items-center justify-center gap-2">
            <ScanLine className="h-4 w-4" />
            {processing ? "Processing data…" : "Capture & Process Data"}
          </button>
        </form>
      )}
    </div>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="font-display text-xl text-gold">{title}</h2>
      {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
    </div>
  );
}

function Dropzone({ label, fileName, onFile, onClear }: { label: string; fileName?: string; onFile: (n: string) => void; onClear: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [hover, setHover] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setHover(true); }}
      onDragLeave={() => setHover(false)}
      onDrop={(e) => {
        e.preventDefault();
        setHover(false);
        const f = e.dataTransfer.files?.[0];
        if (f) onFile(f.name);
      }}
      onClick={() => inputRef.current?.click()}
      className={`luxury-border bg-background rounded-lg p-4 cursor-pointer transition group ${
        hover ? "border-gold bg-accent/40" : "hover:bg-secondary/40"
      }`}
    >
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      {fileName ? (
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gold truncate">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span className="truncate font-mono">{fileName}</span>
          </div>
          <button type="button" onClick={(e) => { e.stopPropagation(); onClear(); }} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-center justify-center py-4 text-muted-foreground">
          <Upload className="h-5 w-5 mb-2 text-gold/70 group-hover:text-gold" />
          <div className="text-xs">Drag & drop or click to upload</div>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f.name);
        }}
      />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm mt-1">{value}</div>
    </div>
  );
}
