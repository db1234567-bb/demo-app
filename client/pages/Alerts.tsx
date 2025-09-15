import { countDiarrheaByVillageInHours, getVillages, isWaterBad, latestWaterReadingByVillage } from "@/lib/storage";
import { getLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { sendSMS, readSMSLogs, SMSLog } from "@/lib/sms";

function computeAlert(village: string) {
  const diarrheaCount = countDiarrheaByVillageInHours(48)[village] ?? 0;
  const latestWater = latestWaterReadingByVillage()[village];
  const badWater = latestWater ? isWaterBad(latestWater) : false;

  const orange = diarrheaCount > 5 || badWater;
  const red = diarrheaCount > 10 && badWater;

  let level: "Green" | "Orange" | "Red" = "Green";
  if (red) level = "Red";
  else if (orange) level = "Orange";

  return { level, diarrheaCount, badWater, latestWater };
}

export default function AlertsPage() {
  const villages = getVillages();

  const data = villages.map((v) => ({ village: v, ...computeAlert(v) }));

  if (data.length === 0) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold tracking-tight">Alerts</h1>
        <p className="mt-2 text-sm text-muted-foreground">No data yet. Add symptom reports and water quality readings to see alerts.</p>
      </div>
    );
  }

  const alerts = data.filter((d) => d.level !== "Green");
  const [phone, setPhone] = useState("");
  const [logs, setLogs] = useState<SMSLog[]>(readSMSLogs());
  const [sending, setSending] = useState(false);

  async function simulateSMS() {
    if (!phone || alerts.length === 0) return;
    setSending(true);
    try {
      for (const a of alerts) {
        const msg = `${a.level} alert in ${a.village}: ${a.diarrheaCount} diarrhea cases in 48h; Water ${a.badWater ? "unsafe" : "ok"}.`;
        await sendSMS(phone, msg);
      }
      setLogs(readSMSLogs());
    } finally {
      setSending(false);
    }
  }

  function speakAlert(village: string, level: "Orange" | "Red") {
    const lang = getLang();
    let text = "";
    if (lang === "hi") {
      text = level === "Red" ? `ध्यान दें! ${village} में गंभीर प्रकोप की चेतावनी।` : `${village} में जोखिम की चेतावनी।`;
    } else if (lang === "as") {
      text = level === "Red" ? `সাৱধান! ${village}ত ভয়ংকৰ সংক্ৰমণৰ সতৰ্কবাণী।` : `${village}ত বিপদজনক অৱস্থাৰ সতৰ্কবাণী।`;
    } else {
      text = level === "Red" ? `Attention! Outbreak alert in ${village}.` : `Risk alert in ${village}.`;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "hi" ? "hi-IN" : lang === "as" ? "as-IN" : "en-US";
    window.speechSynthesis.speak(utter);
  }

  function badge(level: "Green" | "Orange" | "Red") {
    if (level === "Red") return "bg-red-100 text-red-700";
    if (level === "Orange") return "bg-amber-100 text-amber-700";
    return "bg-green-100 text-green-700";
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Alerts</h1>
        <p className="text-sm text-muted-foreground">Rules: Orange if more than 5 diarrhea cases in last 2 days or bad water. Red if more than 10 cases in last 2 days and bad water.</p>
      </div>

      <div className="mb-6 rounded-md border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="grow">
            <label className="block text-xs text-muted-foreground">Phone (prototype)</label>
            <input value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="e.g. +91XXXXXXXXXX" className="h-10 w-full rounded-md border bg-background px-3" />
          </div>
          <button onClick={simulateSMS} disabled={!phone || alerts.length===0 || sending} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">
            {sending ? "Sending..." : "Simulate SMS for risks"}
          </button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="border-b text-left uppercase tracking-wide text-muted-foreground">
                <th className="px-2 py-1">Time</th>
                <th className="px-2 py-1">To</th>
                <th className="px-2 py-1">Message</th>
                <th className="px-2 py-1">Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.length===0 && (
                <tr><td className="px-2 py-2 text-muted-foreground" colSpan={4}>No SMS logs yet.</td></tr>
              )}
              {logs.slice(0,5).map(l => (
                <tr key={l.id} className="border-b last:border-0">
                  <td className="px-2 py-1">{new Date(l.createdAt).toLocaleString()}</td>
                  <td className="px-2 py-1">{l.to}</td>
                  <td className="px-2 py-1">{l.message}</td>
                  <td className="px-2 py-1">{l.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="mb-4 space-y-2">
          {alerts.map((a) => (
            <div key={a.village} className={cn("flex items-center justify-between rounded-md border p-3 text-sm shadow-sm", a.level === "Red" ? "bg-red-50" : "bg-amber-50")}>
              <div className="flex items-center gap-2">
                <span>{a.level === "Red" ? "🔴" : "🟠"}</span>
                <div>
                  <div className="font-medium">{a.level} alert in {a.village}</div>
                  <div className="text-xs text-muted-foreground">{a.diarrheaCount} diarrhea cases in 48h • Water {a.badWater ? "unsafe" : "ok"}</div>
                </div>
              </div>
              <button className="rounded-md border px-3 py-1 text-xs hover:bg-accent" onClick={() => speakAlert(a.village, a.level as "Orange" | "Red")}>Play voice alert</button>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {data.map((row) => (
          <div key={row.village} className="rounded-lg border p-5 shadow-sm bg-white/60">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{row.village}</h3>
              <span className={cn("rounded-full px-3 py-1 text-xs font-medium", badge(row.level))}>{row.level}</span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Diarrhea (48h)</dt>
                <dd className="font-medium">{row.diarrheaCount}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Water Status</dt>
                <dd className="font-medium">{row.badWater ? "Bad" : "Good"}</dd>
              </div>
            </dl>
            <div className="mt-3 text-xs text-muted-foreground">
              {row.latestWater ? `Last water reading: pH ${row.latestWater.ph.toFixed(2)}, NTU ${row.latestWater.turbidity.toFixed(1)}, Cont ${row.latestWater.contamination.toFixed(2)} at ${new Date(row.latestWater.createdAt).toLocaleString()}` : "No water data yet"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
