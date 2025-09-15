export type Symptom = "Diarrhea" | "Fever" | "Vomiting" | "Jaundice";

export interface SymptomReport {
  id: string;
  patientName: string;
  age: number;
  village: string;
  symptoms: Symptom[];
  createdAt: string; // ISO date
  synced: boolean;
}

export interface WaterQualityReading {
  id: string;
  village: string;
  ph: number;
  turbidity: number; // NTU
  contamination: number; // arbitrary units
  createdAt: string; // ISO date
}

export const REPORTS_KEY = "sch_reports";
export const WATER_KEY = "sch_water";
export const INTERVENTIONS_KEY = "sch_interventions";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function readReports(): SymptomReport[] {
  return safeParse(localStorage.getItem(REPORTS_KEY), [] as SymptomReport[]);
}

export function writeReports(list: SymptomReport[]) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(list));
}

export function addReport(report: SymptomReport) {
  const list = readReports();
  list.unshift(report);
  writeReports(list);
}

export function markUnsyncedReportsAsSynced() {
  const list = readReports();
  let changed = false;
  const updated = list.map((r) => {
    if (!r.synced) {
      changed = true;
      return { ...r, synced: true };
    }
    return r;
  });
  if (changed) writeReports(updated);
}

export function readWaterReadings(): WaterQualityReading[] {
  return safeParse(localStorage.getItem(WATER_KEY), [] as WaterQualityReading[]);
}

export function writeWaterReadings(list: WaterQualityReading[]) {
  localStorage.setItem(WATER_KEY, JSON.stringify(list));
}

export function addWaterReading(entry: WaterQualityReading) {
  const list = readWaterReadings();
  list.unshift(entry);
  writeWaterReadings(list);
}

export function isWaterBad(reading: WaterQualityReading): boolean {
  const badPH = reading.ph < 6.5 || reading.ph > 8.5;
  const badTurbidity = reading.turbidity > 5; // NTU threshold
  const badCont = reading.contamination > 0; // any detected contamination
  return badPH || badTurbidity || badCont;
}

export function getVillages(): string[] {
  const a = new Set<string>();
  for (const r of readReports()) a.add(r.village.trim());
  for (const w of readWaterReadings()) a.add(w.village.trim());
  return Array.from(a).filter(Boolean).sort();
}

export function getReportsInLastHours(hours: number): SymptomReport[] {
  const since = Date.now() - hours * 60 * 60 * 1000;
  return readReports().filter((r) => new Date(r.createdAt).getTime() >= since);
}

export function countDiarrheaByVillageInHours(hours: number): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const r of getReportsInLastHours(hours)) {
    if (r.symptoms.includes("Diarrhea")) {
      counts[r.village] = (counts[r.village] ?? 0) + 1;
    }
  }
  return counts;
}

export function latestWaterReadingByVillage(): Record<string, WaterQualityReading | undefined> {
  const map: Record<string, WaterQualityReading | undefined> = {};
  for (const r of readWaterReadings()) {
    if (!map[r.village]) map[r.village] = r; // list is newest-first
  }
  return map;
}

export function casesPerDay(lastNDays: number): { date: string; count: number }[] {
  const today = new Date();
  const buckets: Record<string, number> = {};
  for (let i = lastNDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    buckets[key] = 0;
  }
  for (const r of readReports()) {
    const key = r.createdAt.slice(0, 10);
    if (key in buckets) buckets[key] += 1;
  }
  return Object.entries(buckets).map(([date, count]) => ({ date, count }));
}

export function sortByDate<T extends { createdAt: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export type InterventionType = "Medicines" | "Awareness" | "CleanWater";
export interface Intervention { id: string; village: string; type: InterventionType; createdAt: string }

export function readInterventions(): Intervention[] {
  return safeParse(localStorage.getItem(INTERVENTIONS_KEY), [] as Intervention[]);
}

export function writeInterventions(list: Intervention[]) {
  localStorage.setItem(INTERVENTIONS_KEY, JSON.stringify(list));
}

export function addIntervention(entry: Intervention) {
  const list = readInterventions();
  list.unshift(entry);
  writeInterventions(list);
}

export function totalReportsCount(): number { return readReports().length; }
export function totalWaterCount(): number { return readWaterReadings().length; }
