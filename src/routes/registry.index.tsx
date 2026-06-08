import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useEffect, useMemo, useState } from "react";
import { getBars, type GoldBar } from "@/lib/mock-data";
import { Table, StatusPill } from "./dashboard";
import { Search, X } from "lucide-react";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/registry/")(
  {
  head: () => ({ meta: [{ title: "Identity Registry — EM-ID Gold™" }] }),
  component: () => (
    <AppShell>
      <Registry />
    </AppShell>
  ),
});

function Registry() {
  const { user } = useSession();
  const [bars, setBars] = useState<GoldBar[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    setBars(getBars());
    const r = () => setBars(getBars());
    window.addEventListener("emid_bars-change", r);
    return () => window.removeEventListener("emid_bars-change", r);
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return bars;
    return bars.filter(
      (b) =>
        b.barId.toLowerCase().includes(s) ||
        b.serialNumber.toLowerCase().includes(s) ||
        b.fingerprintId.toLowerCase().includes(s)
    );
  }, [bars, q]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs tracking-[0.3em] uppercase text-gold">Registry</div>
          <h1 className="font-display text-5xl mt-2">Identity Registry</h1>
          <p className="text-muted-foreground mt-2">Every gold bar with a verifiable EM-ID identity.</p>
        </div>
        {user?.role === "manufacturer" && (
          <Link to="/registry/new" className="bg-gold text-primary-foreground font-medium px-5 py-3 rounded-md hover:opacity-90 transition">
            Register New Bar
          </Link>
        )}
      </div>

      <div className="luxury-border bg-card rounded-lg p-4 flex items-center gap-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by Bar ID, Serial Number, or EM-ID…"
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
        {q && (
          <button onClick={() => setQ("")} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <Table head={["Bar ID", "Serial", "Weight", "Purity", "Manufacturer", "EM-ID", "Identity Confidence", "Registration Date", "Status", ""]}>
        {filtered.map((b) => (
          <tr key={b.barId} className="border-b border-border/50 hover:bg-secondary/30">
            <td className="px-4 py-3 font-mono text-gold">{b.barId}</td>
            <td className="px-4 py-3">{b.serialNumber}</td>
            <td className="px-4 py-3">{b.weight}</td>
            <td className="px-4 py-3">{b.purity}</td>
            <td className="px-4 py-3">{b.manufacturer}</td>
            <td className="px-4 py-3 font-mono text-xs text-gold">{b.fingerprintId}</td>
            <td className="px-4 py-3 font-mono text-xs">{b.confidenceScore ?? "—"}</td>
            <td className="px-4 py-3 text-sm">{b.registrationDate}</td>
            <td className="px-4 py-3"><StatusPill status={b.status} /></td>
            <td className="px-4 py-3 text-right">
              <Link to="/record/$barId" params={{ barId: b.barId }} className="text-xs text-gold hover:underline">View Details</Link>
            </td>
          </tr>
        ))}
        {filtered.length === 0 && (
          <tr><td colSpan={10} className="px-4 py-10 text-center text-muted-foreground">No bars match your search.</td></tr>
        )}
      </Table>
    </div>
  );
}
