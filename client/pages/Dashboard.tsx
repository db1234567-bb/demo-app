import { casesPerDay, getVillages, readReports, sortByDate, readWaterReadings, addIntervention, readInterventions, InterventionType } from "@/lib/storage";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useEffect, useMemo, useState } from "react";
import { parseCSV } from "@/lib/csv";
import { classifyDisease, Disease } from "@/lib/disease";

function hashToPercent(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  const x = (h % 80) + 10; // 10% - 90%
  const y = ((h >>> 8) % 60) + 20; // 20% - 80%
  return { x, y };
}

export default function DashboardPage() {
  const villages = getVillages();
  const chartData = casesPerDay(14);
  const reports = sortByDate(readReports());
  const waters = useMemo(() => readWaterReadings(), []);
  const [village, setVillage] = useState("");
  const [type, setType] = useState<InterventionType>("Medicines");
  const [interventions, setInterventions] = useState(readInterventions());
  const [dataset, setDataset] = useState<Array<{ pH: number; turbidity: number; monsoon: string; bacteria: string; temperature: number; label: Disease; predicted: Disease }>>([]);

  useEffect(() => {
    fetch("/data.csv")
      .then((r) => r.text())
      .then((text) => {
        const rows = parseCSV(text);
        const parsed = rows.map((r) => {
          const pH = Number(r["pH"]);
          const turbidity = Number(r["Turbidity"]);
          const monsoon = (r["Monsoon"] || "").toLowerCase() === "yes" ? "Yes" : "No";
          const bacteria = (r["Bacteria_Present"] || "").toLowerCase() === "yes" ? "Yes" : "No";
          const temperature = Number(r["Temperature"]);
          const label = ((r["Disease"] as string) || "None") as Disease;
          const predicted = classifyDisease({ pH, turbidity, monsoon: monsoon === "Yes", bacteria: bacteria === "Yes", temperature });
          return { pH, turbidity, monsoon, bacteria, temperature, label, predicted };
        }).filter((x) => Number.isFinite(x.pH) && Number.isFinite(x.turbidity) && Number.isFinite(x.temperature));
        setDataset(parsed);
      })
      .catch(() => setDataset([]));
  }, []);

  function add() {
    if (!village) return;
    const entry = { id: crypto.randomUUID(), village, type, createdAt: new Date().toISOString() };
    addIntervention(entry);
    setInterventions(readInterventions());
    setVillage("");
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Dashboard</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-sm lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Map (mockup)</h2>
          <div className="relative h-72 w-full overflow-hidden rounded-lg bg-gradient-to-br from-teal-50 to-sky-50">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_rgba(0,0,0,0.05)_1px,_transparent_0)] bg-[length:20px_20px]" />
            {villages.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">No villages yet — add some reports to see markers.</div>
            )}
            {villages.map((v) => {
              const { x, y } = hashToPercent(v);
              return (
                <div key={v} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                  <div className="-translate-x-1/2 -translate-y-1/2">
                    <div className="flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 shadow" />
                      <span className="rounded bg-white/70 px-1.5 py-0.5 text-xs shadow">{v}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Cases (last 14 days)</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
                <defs>
                  <linearGradient id="cases" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" hide={false} />
                <YAxis allowDecimals={false} width={30} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" fill="url(#cases)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Disease Detection (CSV)</h2>
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div><div className="text-muted-foreground">Samples</div><div className="font-semibold">{dataset.length}</div></div>
            <div><div className="text-muted-foreground">Predicted Cholera</div><div className="font-semibold">{dataset.filter(d=>d.predicted==="Cholera").length}</div></div>
            <div><div className="text-muted-foreground">Predicted Typhoid</div><div className="font-semibold">{dataset.filter(d=>d.predicted==="Typhoid").length}</div></div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="border-b text-left uppercase tracking-wide text-muted-foreground">
                  <th className="px-2 py-1">pH</th>
                  <th className="px-2 py-1">NTU</th>
                  <th className="px-2 py-1">Monsoon</th>
                  <th className="px-2 py-1">Bacteria</th>
                  <th className="px-2 py-1">Temp</th>
                  <th className="px-2 py-1">Label</th>
                  <th className="px-2 py-1">Predicted</th>
                </tr>
              </thead>
              <tbody>
                {dataset.slice(0, 12).map((d, i) => (
                  <tr key={i} className="border-b">
                    <td className="px-2 py-1">{d.pH.toFixed(1)}</td>
                    <td className="px-2 py-1">{d.turbidity}</td>
                    <td className="px-2 py-1">{d.monsoon}</td>
                    <td className="px-2 py-1">{d.bacteria}</td>
                    <td className="px-2 py-1">{d.temperature}</td>
                    <td className="px-2 py-1">{d.label}</td>
                    <td className="px-2 py-1 font-medium">{d.predicted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">All Reported Cases</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-3 py-2">Patient</th>
                  <th className="px-3 py-2">Age</th>
                  <th className="px-3 py-2">Village</th>
                  <th className="px-3 py-2">Symptoms</th>
                  <th className="px-3 py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 && (
                  <tr>
                    <td className="px-3 py-3 text-muted-foreground" colSpan={5}>No reports yet.</td>
                  </tr>
                )}
                {reports.map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="px-3 py-2 font-medium">{r.patientName}</td>
                    <td className="px-3 py-2">{r.age}</td>
                    <td className="px-3 py-2">{r.village}</td>
                    <td className="px-3 py-2">{r.symptoms.join(", ")}</td>
                    <td className="px-3 py-2 text-muted-foreground">{new Date(r.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Water Readings</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-3 py-2">Village</th>
                  <th className="px-3 py-2">pH</th>
                  <th className="px-3 py-2">NTU</th>
                  <th className="px-3 py-2">Contamination</th>
                  <th className="px-3 py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {waters.length === 0 && (
                  <tr>
                    <td className="px-3 py-3 text-muted-foreground" colSpan={5}>No water readings yet.</td>
                  </tr>
                )}
                {waters.map((w) => (
                  <tr key={w.id} className="border-b last:border-0">
                    <td className="px-3 py-2 font-medium">{w.village}</td>
                    <td className="px-3 py-2">{w.ph.toFixed(2)}</td>
                    <td className="px-3 py-2">{w.turbidity.toFixed(1)}</td>
                    <td className="px-3 py-2">{w.contamination.toFixed(2)}</td>
                    <td className="px-3 py-2 text-muted-foreground">{new Date(w.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Intervention Tracker</h2>
          <div className="flex flex-wrap items-end gap-2">
            <div>
              <label className="block text-xs text-muted-foreground">Village</label>
              <input value={village} onChange={(e) => setVillage(e.target.value)} className="h-10 rounded-md border bg-background px-3" placeholder="Village" />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value as InterventionType)} className="h-10 rounded-md border bg-background px-3">
                <option value="Medicines">Medicines</option>
                <option value="Awareness">Awareness</option>
                <option value="CleanWater">Clean Water</option>
              </select>
            </div>
            <button onClick={add} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90">Mark</button>
          </div>

          <div className="mt-4 divide-y rounded-md border bg-white/70">
            {interventions.length === 0 && <div className="p-3 text-sm text-muted-foreground">No interventions yet.</div>}
            {interventions.map((i) => (
              <div key={i.id} className="grid gap-2 p-3 sm:grid-cols-4">
                <div className="font-medium">{i.village}</div>
                <div className="text-sm">{i.type}</div>
                <div className="text-xs text-muted-foreground">{new Date(i.createdAt).toLocaleString()}</div>
                <div className="text-xs sm:text-right">✅ Recorded</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
