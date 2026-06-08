import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/StatCard";
import { useSession } from "@/hooks/use-session";
import { getBars, getCounters, getVerifications, type Counters } from "@/lib/mock-data";
import { ROLE_LABELS } from "@/lib/auth";
import { useEffect, useState } from "react";
import { Database, Fingerprint, ShieldCheck, ShieldAlert, ClipboardCheck, Coins, ScanLine, BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — EM-ID Gold™" }] }),
  component: () => (
    <AppShell>
      <Dashboard />
    </AppShell>
  ),
});

function Dashboard() {
  const { user } = useSession();
  const [bars, setBars] = useState(() => (typeof window !== "undefined" ? getBars() : []));
  const [verifs, setVerifs] = useState(() => (typeof window !== "undefined" ? getVerifications() : []));
  const [counters, setCounters] = useState<Counters>(() => (typeof window !== "undefined" ? getCounters() : { signaturesCaptured: 0, emidsGenerated: 0 }));

  useEffect(() => {
    setBars(getBars());
    setVerifs(getVerifications());
    setCounters(getCounters());
    const r1 = () => setBars(getBars());
    const r2 = () => setVerifs(getVerifications());
    const r3 = () => setCounters(getCounters());
    window.addEventListener("emid_bars-change", r1);
    window.addEventListener("emid_verifications-change", r2);
    window.addEventListener("emid_counters-change", r3);
    return () => {
      window.removeEventListener("emid_bars-change", r1);
      window.removeEventListener("emid_verifications-change", r2);
      window.removeEventListener("emid_counters-change", r3);
    };
  }, []);

  if (!user) return null;

  const verified = verifs.filter((v) => v.result === "Verified").length;
  const failed = verifs.filter((v) => v.result === "Failed").length;
  const captured = Math.max(counters.signaturesCaptured, bars.length);
  const generated = Math.max(counters.emidsGenerated, bars.length);

  return (
    <div className="space-y-10">
      <div>
        <div className="text-xs tracking-[0.3em] uppercase text-gold">{ROLE_LABELS[user.role]} Workspace</div>
        <h1 className="font-display text-5xl mt-2">Welcome, {user.fullName.split(" ")[0]}.</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Your Identity Lifecycle Dashboard — an overview of registered identities and verification activity across the EM-ID Gold™ registry.
        </p>
      </div>

      {user.role === "manufacturer" && (
        <>
          <LifecycleTracker captured={captured} generated={generated} registered={bars.length} verified={verified} />
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-5">
            <StatCard label="Gold Bars Captured" value={captured} icon={ScanLine} />
            <StatCard label="EM-IDs Generated" value={generated} icon={Fingerprint} />
            <StatCard label="New Identities Created" value={generated} icon={BadgeCheck} />
            <StatCard label="Bars Registered" value={bars.length} icon={Database} />
            <StatCard label="Verification Requests" value={verifs.length} icon={ShieldCheck} />
          </div>
          <RecentBarsTable />
          <div className="flex gap-3 flex-wrap">
            <Link to="/capture" className="inline-flex items-center gap-2 bg-gold text-primary-foreground px-5 py-3 rounded-md font-medium hover:opacity-90 transition">
              <ScanLine className="h-4 w-4" /> Start New Bar Onboarding
            </Link>
            <Link to="/registry" className="inline-flex items-center gap-2 luxury-border px-5 py-3 rounded-md hover:bg-secondary transition">
              View Identity Registry
            </Link>
          </div>
        </>
      )}

      {user.role === "vault_operator" && (
        <>
          <div className="grid md:grid-cols-3 gap-5">
            <StatCard label="Total Verifications" value={verifs.length} icon={ShieldCheck} />
            <StatCard label="Verified Bars" value={verified} icon={Fingerprint} />
            <StatCard label="Failed Verifications" value={failed} icon={ShieldAlert} />
          </div>
          <RecentVerificationsTable />
        </>
      )}

      {user.role === "bullion_dealer" && (
        <>
          <div className="grid md:grid-cols-3 gap-5">
            <StatCard label="Verification Requests" value={verifs.length} icon={Coins} />
            <StatCard label="Verified Transactions" value={verified} icon={ShieldCheck} />
            <StatCard label="Failed Verifications" value={failed} icon={ShieldAlert} />
          </div>
          <RecentVerificationsTable />
        </>
      )}

      {user.role === "auditor" && (
        <>
          <div className="grid md:grid-cols-3 gap-5">
            <StatCard label="Total Audits" value={verifs.length} icon={ClipboardCheck} />
            <StatCard label="Successful Matches" value={verified} icon={ShieldCheck} />
            <StatCard label="Failed Matches" value={failed} icon={ShieldAlert} />
          </div>
          <AuditLogsTable />
        </>
      )}
    </div>
  );
}

function LifecycleTracker({ captured, generated, registered, verified }: { captured: number; generated: number; registered: number; verified: number }) {
  const stages = [
    { label: "Capture", value: captured, icon: ScanLine },
    { label: "Identity Creation", value: generated, icon: Fingerprint },
    { label: "Registration", value: registered, icon: Database },
    { label: "Verification", value: verified, icon: BadgeCheck },
  ];
  return (
    <section className="luxury-border bg-card rounded-xl p-6">
      <div className="text-xs tracking-[0.3em] uppercase text-gold mb-4">Identity Lifecycle</div>
      <div className="flex items-center gap-2 overflow-x-auto">
        {stages.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="flex items-center gap-2 flex-1 min-w-[160px]">
              <div className="flex-1 luxury-border bg-background rounded-lg px-4 py-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-md bg-accent/40 flex items-center justify-center text-gold shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</div>
                  <div className="font-display text-2xl text-gold leading-tight">{s.value}</div>
                </div>
              </div>
              {i < stages.length - 1 && <span className="text-gold/60 text-lg shrink-0">→</span>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function RecentBarsTable() {
  const bars = getBars().slice(0, 6);
  return (
    <section>
      <SectionTitle title="Registered Bars" subtitle="Most recent entries in your registry" />
      <Table
        head={["Bar ID", "Serial Number", "Weight", "Purity", "Fingerprint ID", "Registered", "Status"]}
      >
        {bars.map((b) => (
          <tr key={b.barId} className="border-b border-border/50 hover:bg-secondary/30">
            <td className="px-4 py-3 font-mono text-gold">{b.barId}</td>
            <td className="px-4 py-3">{b.serialNumber}</td>
            <td className="px-4 py-3">{b.weight}</td>
            <td className="px-4 py-3">{b.purity}</td>
            <td className="px-4 py-3 font-mono text-xs">{b.fingerprintId}</td>
            <td className="px-4 py-3">{b.registrationDate}</td>
            <td className="px-4 py-3"><StatusPill status={b.status} /></td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

function RecentVerificationsTable() {
  const rows = getVerifications().slice(0, 6);
  return (
    <section>
      <SectionTitle title="Recent Verifications" subtitle="Latest verification activity" />
      <Table head={["Date", "User", "Bar ID", "Result", "Score"]}>
        {rows.map((v) => (
          <tr key={v.id} className="border-b border-border/50 hover:bg-secondary/30">
            <td className="px-4 py-3">{v.date}</td>
            <td className="px-4 py-3">{v.user}</td>
            <td className="px-4 py-3 font-mono text-gold">{v.barId}</td>
            <td className="px-4 py-3"><ResultPill result={v.result} /></td>
            <td className="px-4 py-3">{v.matchScore ?? "—"}</td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

function AuditLogsTable() {
  const rows = getVerifications();
  function exportCsv() {
    const header = ["Date", "User", "Role", "Bar ID", "Result"];
    const lines = [header.join(",")].concat(
      rows.map((r) => [r.date, r.user, r.role, r.barId, r.result].join(","))
    );
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "audit-logs.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section>
      <div className="flex items-end justify-between mb-4">
        <SectionTitle title="Audit Logs" subtitle="Complete history of verification attempts" inline />
        <button onClick={exportCsv} className="text-sm luxury-border px-4 py-2 rounded-md hover:bg-secondary transition">
          Export CSV
        </button>
      </div>
      <Table head={["Date", "User", "Bar ID", "Result"]}>
        {rows.map((v) => (
          <tr key={v.id} className="border-b border-border/50 hover:bg-secondary/30">
            <td className="px-4 py-3">{v.date}</td>
            <td className="px-4 py-3">{v.user}</td>
            <td className="px-4 py-3 font-mono text-gold">{v.barId}</td>
            <td className="px-4 py-3"><ResultPill result={v.result} /></td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

export function SectionTitle({ title, subtitle, inline }: { title: string; subtitle?: string; inline?: boolean }) {
  return (
    <div className={inline ? "" : "mb-4"}>
      <h2 className="font-display text-2xl">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="luxury-border rounded-lg overflow-hidden bg-card">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              {head.map((h) => (
                <th key={h} className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full luxury-border text-gold bg-accent/40">
      <span className="h-1.5 w-1.5 rounded-full bg-gold" /> {status}
    </span>
  );
}

export function ResultPill({ result }: { result: "Verified" | "Failed" }) {
  const ok = result === "Verified";
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
        ok ? "text-success border-success/40 bg-success/10" : "text-destructive border-destructive/40 bg-destructive/10"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-success" : "bg-destructive"}`} /> {result}
    </span>
  );
}
