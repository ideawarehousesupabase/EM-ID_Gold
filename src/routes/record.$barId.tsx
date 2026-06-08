import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { findBar, getVerifications, type GoldBar, type VerificationEntry } from "@/lib/mock-data";
import { ROLE_LABELS, type Role } from "@/lib/auth";
import { useState } from "react";
import { ArrowLeft, FileText, ShieldCheck, X } from "lucide-react";
import { Table, StatusPill, ResultPill } from "./dashboard";

export const Route = createFileRoute("/record/$barId")({
  head: () => ({ meta: [{ title: "Identity Record — EM-ID Gold™" }] }),
  component: () => (
    <AppShell>
      <IdentityRecord />
    </AppShell>
  ),
});

const DOCUMENT_TYPES = [
  "Surface Scan Image",
  "Microscopic Texture Image",
  "Metallic Scan",
  "Manufacturing Certificate",
] as const;

function roleLabel(r: string) {
  return (ROLE_LABELS as Record<string, string>)[r as Role] ?? r;
}

function IdentityRecord() {
  const { barId } = Route.useParams();
  const bar = findBar(barId);
  const [docModal, setDocModal] = useState<string | null>(null);

  if (!bar) {
    return (
      <div className="max-w-3xl space-y-6">
        <Link to="/registry" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition">
          <ArrowLeft className="h-4 w-4" /> Back to Identity Registry
        </Link>
        <div className="luxury-border bg-card rounded-xl p-8 text-center">
          <h1 className="font-display text-3xl text-muted-foreground">Bar Not Found</h1>
          <p className="text-muted-foreground mt-2">No bar with ID <span className="font-mono text-gold">{barId}</span> exists in the registry.</p>
        </div>
      </div>
    );
  }

  const verifications = getVerifications().filter((v) => v.barId === bar.barId);

  return (
    <div className="max-w-5xl space-y-8">
      {/* Back nav */}
      <Link to="/registry" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition">
        <ArrowLeft className="h-4 w-4" /> Back to Identity Registry
      </Link>

      {/* Page Header */}
      <div>
        <div className="text-xs tracking-[0.3em] uppercase text-gold">Identity Record</div>
        <h1 className="font-display text-5xl mt-2">{bar.barId}</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Complete identity information and verification history for this gold bar.
        </p>
      </div>

      {/* Section A: Gold Bar Information */}
      <section className="luxury-border bg-card rounded-xl p-7 space-y-5 luxury-glow">
        <SectionHeader title="Gold Bar Information" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5">
          <Info label="Bar ID" value={bar.barId} mono />
          <Info label="EM-ID" value={bar.fingerprintId} mono />
          <Info label="Serial Number" value={bar.serialNumber} />
          <Info label="Weight" value={bar.weight} />
          <Info label="Purity" value={bar.purity} />
          <Info label="Manufacturer" value={bar.manufacturer} />
          <Info label="Registration Date" value={bar.registrationDate} />
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Status</div>
            <div className="mt-1"><StatusPill status={bar.status} /></div>
          </div>
        </div>
      </section>

      {/* Section B: Identity Information */}
      <section className="luxury-border bg-card rounded-xl p-7 space-y-5">
        <SectionHeader title="Identity Information" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5">
          <div className="col-span-2">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Generated EM-ID</div>
            <div className="mt-1 font-mono text-lg text-gold">{bar.fingerprintId}</div>
          </div>
          <Info label="Identity Confidence Score" value={bar.confidenceScore ?? "—"} mono />
          <Info label="Verification Confidence" value={verifications.length > 0 && verifications[0].matchScore ? verifications[0].matchScore : "—"} mono />
        </div>
        <div className="luxury-border bg-background rounded-md p-4">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground/60 mb-1">Signature Hash</div>
          <div className="font-mono text-sm text-gold">{bar.signatureHash ?? "—"}</div>
        </div>
      </section>

      {/* Section C: Supporting Documents */}
      <section className="luxury-border bg-card rounded-xl p-7 space-y-5">
        <SectionHeader title="Supporting Documents" />
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {DOCUMENT_TYPES.map((docName) => (
            <button
              key={docName}
              onClick={() => setDocModal(docName)}
              className="luxury-border bg-background rounded-lg p-5 text-left hover:bg-secondary/40 transition group cursor-pointer"
            >
              <div className="h-10 w-10 rounded-md bg-accent/40 flex items-center justify-center text-gold mb-3 group-hover:bg-accent/60 transition">
                <FileText className="h-5 w-5" />
              </div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{docName}</div>
              <div className="text-[10px] text-muted-foreground/50 mt-1">Click to preview</div>
            </button>
          ))}
        </div>
      </section>

      {/* Section D: Verification History */}
      <section className="space-y-4">
        <SectionHeader title="Verification History" />
        {verifications.length > 0 ? (
          <Table head={["Date", "User", "Role", "Result"]}>
            {verifications.map((v) => (
              <tr key={v.id} className="border-b border-border/50 hover:bg-secondary/30">
                <td className="px-4 py-3">{v.date}</td>
                <td className="px-4 py-3">{v.user}</td>
                <td className="px-4 py-3 text-gold">{roleLabel(v.role)}</td>
                <td className="px-4 py-3"><ResultPill result={v.result} /></td>
              </tr>
            ))}
          </Table>
        ) : (
          <div className="luxury-border bg-card rounded-lg p-8 text-center text-muted-foreground">
            No verification events recorded for this bar.
          </div>
        )}
      </section>

      {/* Document Preview Modal */}
      {docModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDocModal(null)}>
          <div className="luxury-border bg-card rounded-xl max-w-lg w-full p-8 luxury-glow" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="text-xs tracking-widest uppercase text-gold">Document Preview</div>
                <h2 className="font-display text-2xl mt-1">{docModal}</h2>
              </div>
              <button onClick={() => setDocModal(null)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="luxury-border bg-background rounded-lg p-8 flex flex-col items-center justify-center text-center">
              <FileText className="h-12 w-12 text-muted-foreground/40 mb-4" />
              <p className="text-sm text-muted-foreground">
                Document preview not available for previously registered bars.
              </p>
              <p className="text-xs text-muted-foreground/50 mt-2">
                Documents are available during the active registration session.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <h2 className="font-display text-xl text-gold">{title}</h2>;
}

function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 text-sm ${mono ? "font-mono text-gold" : ""}`}>{value}</div>
    </div>
  );
}
