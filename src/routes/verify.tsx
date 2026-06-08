import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useState } from "react";
import { addVerification, findBar, mockScore, type GoldBar } from "@/lib/mock-data";
import { useSession } from "@/hooks/use-session";
import { Field, inputCls } from "./signup";
import { ShieldCheck, ShieldAlert, Fingerprint, BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/verify")({
  head: () => ({ meta: [{ title: "Verify Bar — EM-ID Gold™" }] }),
  component: () => (
    <AppShell>
      <Verify />
    </AppShell>
  ),
});

type Result =
  | { kind: "verified"; bar: GoldBar; score: string }
  | { kind: "failed"; query: string };

function Verify() {
  const { user } = useSession();
  const [serial, setSerial] = useState("");
  const [fingerprint, setFingerprint] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const q = (serial || fingerprint).trim();
    if (!q) return;
    const bar = findBar(q);
    if (bar) {
      const score = mockScore();
      setResult({ kind: "verified", bar, score });
      addVerification({
        user: user.fullName,
        role: user.role,
        barId: bar.barId,
        serialNumber: bar.serialNumber,
        emid: bar.fingerprintId,
        signatureHash: bar.signatureHash,
        result: "Verified",
        matchScore: score,
      });
    } else {
      setResult({ kind: "failed", query: q });
      addVerification({
        user: user.fullName,
        role: user.role,
        barId: q,
        result: "Failed",
      });
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <div className="text-xs tracking-[0.3em] uppercase text-gold">Verification</div>
        <h1 className="font-display text-5xl mt-2">Verify Gold Bar</h1>
        <p className="text-muted-foreground mt-2">Enter a Serial Number or EM-ID to verify a bar against the registry.</p>
      </div>

      <form onSubmit={onSubmit} className="luxury-border bg-card rounded-xl p-8 space-y-5">
        <Field label="Serial Number">
          <input value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="e.g. PAMP-2024-AX-7781" className={inputCls} />
        </Field>
        <div className="text-center text-xs uppercase tracking-widest text-muted-foreground">— or —</div>
        <Field label="EM-ID">
          <input value={fingerprint} onChange={(e) => setFingerprint(e.target.value)} placeholder="e.g. EMID-839201-XA92" className={inputCls} />
        </Field>
        <button className="w-full bg-gold text-primary-foreground font-medium py-3 rounded-md hover:opacity-90 transition flex items-center justify-center gap-2">
          <Fingerprint className="h-4 w-4" /> Verify
        </button>
      </form>

      {result?.kind === "verified" && (
        <div className="rounded-xl overflow-hidden border border-success/30 luxury-glow">
          {/* Authenticity Status Header */}
          <div className="bg-success/10 border-b border-success/20 px-8 py-6">
            <div className="text-[10px] font-semibold uppercase tracking-[0.3em] text-success/70 mb-3">Authenticity Status</div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-success/20 border border-success/30 flex items-center justify-center">
                <BadgeCheck className="h-6 w-6 text-success" />
              </div>
              <div>
                <div className="font-display text-2xl text-success">✓ Genuine Gold Bar Verified</div>
                <div className="text-sm text-success/80 mt-0.5">This gold bar exists within the EM-ID Gold registry and matches the registered identity record.</div>
              </div>
            </div>
          </div>

          {/* Verification Details */}
          <div className="bg-card px-8 py-6 space-y-6">
            {/* Verification Badge */}
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-success/40 bg-success/10 text-success font-medium">
                <span className="h-2 w-2 rounded-full bg-success" /> Verified — Registry Match Confirmed
              </span>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-5">
              <Info label="Bar ID" value={result.bar.barId} mono />
              <Info label="EM-ID" value={result.bar.fingerprintId} mono />
              <Info label="Serial Number" value={result.bar.serialNumber} />
              <Info label="Manufacturer" value={result.bar.manufacturer} />
              <Info label="Registration Date" value={result.bar.registrationDate} />
              <Info label="Purity" value={result.bar.purity} />
              <Info label="Identity Confidence Score" value={result.bar.confidenceScore ?? "—"} mono />
              <Info label="Verification Confidence" value={result.score} mono />
            </div>

            {/* Signature Hash */}
            <div className="luxury-border bg-background rounded-md p-4">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground/60 mb-1">Signature Hash</div>
              <div className="font-mono text-sm text-gold">{result.bar.signatureHash ?? "—"}</div>
            </div>
          </div>
        </div>
      )}

      {result?.kind === "failed" && (
        <div className="rounded-xl p-8 border border-destructive/40 bg-destructive/10">
          <div className="flex items-center gap-3 text-destructive">
            <ShieldAlert className="h-7 w-7" />
            <div>
              <div className="font-display text-2xl">No Match Found</div>
              <div className="text-sm opacity-90">Potential counterfeit. The identifier <span className="font-mono">{result.query}</span> does not match any registered bar.</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 ${mono ? "font-mono text-gold" : ""}`}>{value}</div>
    </div>
  );
}
