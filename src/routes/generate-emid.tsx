import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useSession } from "@/hooks/use-session";
import { useEffect, useState } from "react";
import {
  bumpCounter,
  clearPendingCapture,
  generateFingerprint,
  generateSignatureHash,
  getPendingCapture,
  savePendingEmid,
  type CapturedSignature,
  type GeneratedEmid,
} from "@/lib/mock-data";
import { CheckCircle2, Fingerprint, Loader2, ScanLine } from "lucide-react";

export const Route = createFileRoute("/generate-emid")({
  head: () => ({ meta: [{ title: "Generate EM-ID — EM-ID Gold™" }] }),
  component: () => (
    <AppShell>
      <Generate />
    </AppShell>
  ),
});

const STEPS = [
  "Analyzing Gold Bar Characteristics",
  "Reviewing Physical and Manufacturing Data",
  "Creating Unique Identity Profile",
  "Generating Permanent EM-ID",
];

function Generate() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [capture, setCapture] = useState<CapturedSignature | null>(null);
  const [stage, setStage] = useState(-1); // -1 idle
  const [result, setResult] = useState<GeneratedEmid | null>(null);

  useEffect(() => {
    setCapture(getPendingCapture());
  }, []);

  if (user && user.role !== "manufacturer") {
    return (
      <div className="luxury-border bg-card rounded-lg p-8 text-muted-foreground">
        Only Manufacturer accounts can generate EM-IDs.
      </div>
    );
  }

  if (!capture) {
    return (
      <div className="max-w-2xl space-y-6">
        <div>
          <div className="text-xs tracking-[0.3em] uppercase text-gold">Step 2 of 3</div>
          <h1 className="font-display text-5xl mt-2">Generate EM-ID</h1>
        </div>
        <div className="luxury-border bg-card rounded-xl p-8">
          <p className="text-muted-foreground">
            No captured signature available. Start by capturing a gold bar's metallic signature.
          </p>
          <Link
            to="/capture"
            className="inline-flex items-center gap-2 mt-5 bg-gold text-primary-foreground px-5 py-2.5 rounded-md font-medium hover:opacity-90 transition"
          >
            <ScanLine className="h-4 w-4" /> Capture Gold Bar Data
          </Link>
        </div>
      </div>
    );
  }

  async function run() {
    setStage(0);
    for (let i = 0; i < STEPS.length; i++) {
      setStage(i);
      await new Promise((r) => setTimeout(r, 900));
    }
    const emid = generateFingerprint();
    const signatureHash = generateSignatureHash();
    const confidence = (99.0 + Math.random()).toFixed(1) + "%";
    const fpScore = (98.5 + Math.random() * 1.4).toFixed(1) + "%";
    const generated: GeneratedEmid = {
      ...capture!,
      emid,
      signatureHash,
      confidenceScore: confidence,
      fingerprintMatchScore: fpScore,
    };
    savePendingEmid(generated);
    bumpCounter("emidsGenerated");
    setResult(generated);
    setStage(STEPS.length);
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs tracking-[0.3em] uppercase text-gold">Step 2 of 3 — AI Identity Engine</div>
        <h1 className="font-display text-5xl mt-2">Generate EM-ID</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Run AI analysis on the captured gold bar data to derive a unique electromagnetic identity for this bar.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: captured info */}
        <div className="luxury-border bg-card rounded-xl p-7 space-y-6">
          <h2 className="font-display text-xl text-gold">Captured Input</h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Info label="Serial Number" value={capture.serialNumber} />
            <Info label="Manufacturer" value={capture.manufacturer} />
            <Info label="Weight" value={capture.weight} />
            <Info label="Purity" value={capture.purity} />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Uploaded Files</div>
            <ul className="space-y-1.5 text-sm">
              {capture.files.map((f) => (
                <li key={f.label} className="flex items-center justify-between border-b border-border/40 py-1.5">
                  <span className="text-muted-foreground">{f.label}</span>
                  <span className="font-mono text-xs text-gold truncate ml-3">{f.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: analysis */}
        <div className="luxury-border bg-card rounded-xl p-7 space-y-6 luxury-glow">
          <h2 className="font-display text-xl text-gold">Analysis</h2>

          {stage < 0 && !result && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Ready to begin signature analysis and EM-ID derivation.
              </p>
              <button
                onClick={run}
                className="w-full bg-gold text-primary-foreground font-medium py-3 rounded-md hover:opacity-90 transition flex items-center justify-center gap-2"
              >
                <Fingerprint className="h-4 w-4" /> Run AI Analysis
              </button>
            </div>
          )}

          {stage >= 0 && (
            <ul className="space-y-3">
              {STEPS.map((label, i) => {
                const active = stage === i && !result;
                const complete = stage > i || !!result;
                return (
                  <li key={label} className="flex items-center gap-3 text-sm">
                    {complete ? (
                      <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                    ) : active ? (
                      <Loader2 className="h-4 w-4 text-gold animate-spin shrink-0" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-border shrink-0" />
                    )}
                    <span className={complete ? "text-foreground" : active ? "text-gold" : "text-muted-foreground"}>
                      {label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {result && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 text-success">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">EM-ID Generated Successfully</span>
              </div>
              <div className="bg-background luxury-border rounded-md p-4 space-y-3">
                <Info label="Generated EM-ID" value={result.emid} mono />
                <p className="text-xs text-muted-foreground">This identity has been generated using the submitted physical characteristics and manufacturing records.</p>
                <Info label="Signature Hash" value={`${result.signatureHash}…`} mono />
                <div className="grid grid-cols-2 gap-3">
                  <Info label="Identity Confidence Score" value={result.fingerprintMatchScore} mono />
                  <Info label="Verification Confidence" value={result.confidenceScore} mono />
                </div>
              </div>
              <button
                onClick={() => {
                  clearPendingCapture();
                  navigate({ to: "/registry/new" });
                }}
                className="w-full bg-gold text-primary-foreground font-medium py-3 rounded-md hover:opacity-90 transition"
              >
                Proceed to Registration →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 text-sm ${mono ? "font-mono text-gold" : ""}`}>{value}</div>
    </div>
  );
}
