import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Symptom,
  SymptomReport,
  addReport,
  readReports,
  markUnsyncedReportsAsSynced,
} from "@/lib/storage";
import { useI18n } from "@/lib/i18n";

export default function SymptomReportPage() {
  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState<string>("");
  const [village, setVillage] = useState("");
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [online, setOnline] = useState<boolean>(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [submitted, setSubmitted] = useState<SymptomReport | null>(null);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      markUnsyncedReportsAsSynced();
    };
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    // Attempt sync on mount if online
    if (navigator.onLine) markUnsyncedReportsAsSynced();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const symptomOptions: Symptom[] = useMemo(() => ["Diarrhea", "Fever", "Vomiting", "Jaundice"], []);
  const { t } = useI18n();

  function toggleSymptom(s: Symptom) {
    setSymptoms((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedAge = Number(age);
    if (!patientName || !village || !parsedAge || symptoms.length === 0) return;

    const report: SymptomReport = {
      id: crypto.randomUUID(),
      patientName,
      age: parsedAge,
      village,
      symptoms: [...symptoms],
      createdAt: new Date().toISOString(),
      synced: navigator.onLine,
    };

    addReport(report);
    setSubmitted(report);

    setPatientName("");
    setAge("");
    setVillage("");
    setSymptoms([]);
  }

  const reports = readReports();
  const unsyncedCount = reports.filter((r) => !r.synced).length;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Report Symptoms</h1>
          <p className="text-sm text-muted-foreground">Offline-first — data is saved locally and syncs when online. Use the header language to auto-translate labels.</p>
        </div>
        <span className={cn("rounded-full px-3 py-1 text-xs font-medium", online ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700")}>{online ? "Online" : "Offline"}</span>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-lg border bg-card p-5 shadow-sm">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Patient Name</label>
          <input
            required
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3 outline-none ring-offset-background focus:ring-2 focus:ring-ring"
            placeholder="Enter full name"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Age</label>
          <input
            required
            type="number"
            min={0}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3 outline-none ring-offset-background focus:ring-2 focus:ring-ring"
            placeholder="e.g., 35"
          />
        </div>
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
        <div className="grid gap-2">
          <label className="text-sm font-medium">Symptoms</label>
          <div className="flex flex-wrap gap-2">
            {symptomOptions.map((s) => {
              const active = symptoms.includes(s);
              return (
                <button
                  type="button"
                  key={s}
                  onClick={() => toggleSymptom(s)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm",
                    active ? "bg-primary text-primary-foreground" : "hover:bg-accent",
                  )}
                >
                  {t.symptoms[s]}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">Unsynced reports: {unsyncedCount}</div>
          <Button type="submit">Submit Report</Button>
        </div>
      </form>

      {submitted && (
        <div className="mt-6 rounded-lg border bg-green-50 p-4 text-sm text-green-800">
          Report saved for {submitted.patientName}. {submitted.synced ? "Synced." : "Stored locally and will sync when online."}
        </div>
      )}

      <div className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Recent Reports</h2>
        <div className="divide-y rounded-lg border bg-card">
          {reports.length === 0 && (
            <div className="p-4 text-sm text-muted-foreground">No reports yet.</div>
          )}
          {reports.map((r) => (
            <div key={r.id} className="grid gap-1 p-4 sm:grid-cols-5 sm:items-center">
              <div className="font-medium sm:col-span-2">{r.patientName}</div>
              <div className="text-sm text-muted-foreground">{r.village}</div>
              <div className="text-sm">{r.symptoms.join(", ")}</div>
              <div className="text-xs text-muted-foreground sm:text-right">{new Date(r.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
