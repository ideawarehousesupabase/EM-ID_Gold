import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useEffect, useState } from "react";
import { addBar, clearPendingEmid, getPendingEmid, type GeneratedEmid, type GoldBar } from "@/lib/mock-data";
import { useSession } from "@/hooks/use-session";
import { Field, inputCls } from "./signup";
import { CheckCircle2, Fingerprint } from "lucide-react";

export const Route = createFileRoute("/registry/new")({
  head: () => ({ meta: [{ title: "Register Gold Bar — EM-ID Gold™" }] }),
  component: () => (
    <AppShell>
      <RegisterBar />
    </AppShell>
  ),
});

function RegisterBar() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [pending, setPending] = useState<GeneratedEmid | null>(null);
  const [form, setForm] = useState({
    serialNumber: "",
    weight: "",
    purity: "999.9",
    manufacturer: user?.fullName ?? "",
    emid: "",
    signatureHash: "",
    confidenceScore: "",
  });
  const [created, setCreated] = useState<GoldBar | null>(null);

  useEffect(() => {
    const p = getPendingEmid();
    if (p) {
      setPending(p);
      setForm({
        serialNumber: p.serialNumber,
        weight: p.weight,
        purity: p.purity,
        manufacturer: p.manufacturer,
        emid: p.emid,
        signatureHash: p.signatureHash,
        confidenceScore: p.confidenceScore,
      });
    }
  }, []);

  if (user && user.role !== "manufacturer") {
    return (
      <div className="luxury-border bg-card rounded-lg p-8 text-muted-foreground">
        Only Manufacturer accounts can register new gold bars.
      </div>
    );
  }

  if (!pending && !created) {
    return (
      <div className="max-w-2xl space-y-6">
        <div>
          <div className="text-xs tracking-[0.3em] uppercase text-gold">Step 3 of 3</div>
          <h1 className="font-display text-5xl mt-2">Register Gold Bar</h1>
        </div>
        <div className="luxury-border bg-card rounded-xl p-8 space-y-4">
          <p className="text-muted-foreground">
            Registration requires a generated EM-ID. Start by capturing a signature and generating
            the bar's fingerprint identity.
          </p>
          <div className="flex gap-3">
            <Link to="/capture" className="luxury-border px-5 py-2.5 rounded-md hover:bg-secondary transition">
              Capture Signature
            </Link>
            <Link to="/generate-emid" className="bg-gold text-primary-foreground px-5 py-2.5 rounded-md font-medium hover:opacity-90 transition">
              Generate EM-ID
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const bar = addBar({
      serialNumber: form.serialNumber,
      weight: form.weight,
      purity: form.purity,
      manufacturer: form.manufacturer,
      fingerprintId: form.emid,
      signatureHash: form.signatureHash,
      confidenceScore: form.confidenceScore,
    });
    clearPendingEmid();
    setCreated(bar);
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <div className="text-xs tracking-[0.3em] uppercase text-gold">Step 3 of 3 — Identity Registry</div>
        <h1 className="font-display text-5xl mt-2">Register Gold Bar</h1>
        <p className="text-muted-foreground mt-2">
          Review the captured data and the generated EM-ID before issuing a permanent registry record.
        </p>
      </div>

      {created ? (
        <div className="luxury-border bg-card rounded-xl p-8 luxury-glow space-y-5">
          <div className="flex items-center gap-3 text-success">
            <CheckCircle2 className="h-6 w-6" />
            <div>
              <div className="font-display text-2xl">Gold Bar Successfully Registered</div>
              <div className="text-sm text-muted-foreground">
                The EM-ID has been permanently assigned and is now available for verification and traceability.
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Info label="Bar ID" value={created.barId} mono />
            <Info label="EM-ID" value={created.fingerprintId} mono />
            <Info label="Serial Number" value={created.serialNumber} />
            <Info label="Registration Date" value={created.registrationDate} />
            <Info label="Weight" value={created.weight} />
            <Info label="Purity" value={created.purity} />
            <Info label="Manufacturer" value={created.manufacturer} />
            <Info label="Confidence Score" value={created.confidenceScore ?? "—"} mono />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => navigate({ to: "/capture" })}
              className="luxury-border px-5 py-2.5 rounded-md hover:bg-secondary transition"
            >
              Onboard Another Bar
            </button>
            <button
              onClick={() => navigate({ to: "/registry" })}
              className="bg-gold text-primary-foreground font-medium px-5 py-2.5 rounded-md hover:opacity-90 transition"
            >
              View Identity Registry
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="luxury-border bg-card rounded-xl p-8 space-y-8">
          <section className="space-y-5">
            <h2 className="font-display text-xl text-gold">Bar Information</h2>
            <Field label="Serial Number">
              <input required value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Weight">
                <input required value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Purity">
                <input required value={form.purity} onChange={(e) => setForm({ ...form, purity: e.target.value })} className={inputCls} />
              </Field>
            </div>
            <Field label="Manufacturer">
              <input required value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} className={inputCls} />
            </Field>
          </section>

          <section className="space-y-5">
            <h2 className="font-display text-xl text-gold flex items-center gap-2">
              <Fingerprint className="h-4 w-4" /> Generated Identity
            </h2>
            <Field label="Generated EM-ID">
              <input required value={form.emid} onChange={(e) => setForm({ ...form, emid: e.target.value })} className={`${inputCls} font-mono text-gold`} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Signature Hash">
                <input required value={form.signatureHash} onChange={(e) => setForm({ ...form, signatureHash: e.target.value })} className={`${inputCls} font-mono`} />
              </Field>
              <Field label="Confidence Score">
                <input required value={form.confidenceScore} onChange={(e) => setForm({ ...form, confidenceScore: e.target.value })} className={`${inputCls} font-mono`} />
              </Field>
            </div>
          </section>

          <button className="w-full bg-gold text-primary-foreground font-medium py-3 rounded-md hover:opacity-90 transition">
            Register in Identity Registry
          </button>
        </form>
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
