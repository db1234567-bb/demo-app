import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WaterQualityReading, addWaterReading, readWaterReadings, isWaterBad } from "@/lib/storage";

function randomIn(min: number, max: number, decimals = 1) {
  const n = Math.random() * (max - min) + min;
  const p = Math.pow(10, decimals);
  return Math.round(n * p) / p;
}

export default function WaterQualityPage() {
  const [village, setVillage] = useState("");
  const [ph, setPh] = useState<string>("");
  const [turbidity, setTurbidity] = useState<string>("");
  const [contamination, setContamination] = useState<string>("");
  const [saved, setSaved] = useState<WaterQualityReading | null>(null);


  function simulate() {
    setPh(String(randomIn(6.0, 9.2, 2)));
    setTurbidity(String(randomIn(0, 15, 1)));
    setContamination(String(randomIn(0, 3, 2)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const p = Number(ph);
    const t = Number(turbidity);
    const c = Number(contamination);
    if (!village || Number.isNaN(p) || Number.isNaN(t) || Number.isNaN(c)) return;

    const entry: WaterQualityReading = {
      id: crypto.randomUUID(),
      village,
      ph: p,
      turbidity: t,
      contamination: c,
      createdAt: new Date().toISOString(),
    };
    addWaterReading(entry);
    setSaved(entry);

    setVillage("");
    setPh("");
    setTurbidity("");
    setContamination("");
  }

  const list = readWaterReadings();

  function statusEmoji(r: WaterQualityReading) {
    if (!isWaterBad(r)) return "💧 Safe";
    if (r.turbidity > 12 || r.contamination > 1.5 || r.ph < 6.2 || r.ph > 9) return "🚫 Unsafe";
    return "⚠️ Risky";
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Water Quality</h1>
        <p className="text-sm text-muted-foreground">Enter pH, turbidity (NTU), and contamination level. Use the simulator for quick demo values.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-lg border bg-card p-5 shadow-sm">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Village</label>
          <input
            required
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3 outline-none ring-offset-background focus:ring-2 focus:ring-ring"
            placeholder="Village name"
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <div className="grid gap-2">
            <label className="text-sm font-medium">pH</label>
            <input
              required
              type="number"
              step="0.01"
              value={ph}
              onChange={(e) => setPh(e.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 outline-none ring-offset-background focus:ring-2 focus:ring-ring"
              placeholder="7.0"
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium">Turbidity (NTU)</label>
            <input
              required
              type="number"
              step="0.1"
              value={turbidity}
              onChange={(e) => setTurbidity(e.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 outline-none ring-offset-background focus:ring-2 focus:ring-ring"
              placeholder="1.0"
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium">Contamination</label>
            <input
              required
              type="number"
              step="0.01"
              value={contamination}
              onChange={(e) => setContamination(e.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 outline-none ring-offset-background focus:ring-2 focus:ring-ring"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground">Recent entries: {list.length}</div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" onClick={simulate}>Simulate IoT Reading</Button>
            <Button type="submit">Save Reading</Button>
          </div>
        </div>
      </form>

      {saved && (
        <div className={cn("mt-6 rounded-lg border p-4 text-sm", isWaterBad(saved) ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-800")}>
          Saved reading for {saved.village}. Status: {statusEmoji(saved)}
        </div>
      )}

      <div className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Recent Readings</h2>
        <div className="divide-y rounded-lg border bg-card">
          {list.length === 0 && (
            <div className="p-4 text-sm text-muted-foreground">No readings yet.</div>
          )}
          {list.map((r) => (
            <div key={r.id} className="grid gap-2 p-4 sm:grid-cols-6 sm:items-center">
              <div className="font-medium">{r.village}</div>
              <div className="text-sm">pH {r.ph.toFixed(2)}</div>
              <div className="text-sm">NTU {r.turbidity.toFixed(1)}</div>
              <div className="text-sm">Cont {r.contamination.toFixed(2)}</div>
              <div className={cn("text-xs", isWaterBad(r) ? "text-amber-700" : "text-green-700")}>{statusEmoji(r)}</div>
              <div className="text-xs text-muted-foreground sm:text-right">{new Date(r.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
