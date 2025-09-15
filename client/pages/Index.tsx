import { Link } from "react-router-dom";
import { totalReportsCount, totalWaterCount } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import AuthSection from "@/components/auth/AuthSection";

export default function Index() {
  const { t } = useI18n();
  return (
    <div className="relative">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-100 via-white to-white" />

      <section className="mx-auto max-w-5xl py-12 sm:py-16">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-white/70 px-3 py-1 text-xs text-foreground/70 shadow-sm backdrop-blur">
            Hackathon Prototype • Offline-first
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Smart Community Health Monitoring and Early Warning System
          </h1>
          <p className="mx-auto mt-3 max-w-3xl text-sm font-semibold text-emerald-700 sm:text-base">
            {t.tagline}
          </p>
          <p className="mx-auto mt-3 max-w-3xl text-base text-muted-foreground sm:text-lg">
            Focused on water-borne disease surveillance in rural Northeast India. Report symptoms, monitor water quality, and get early alerts to protect communities.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/report" className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90">Report Symptoms</Link>
            <Link to="/dashboard" className="rounded-md border px-5 py-2.5 text-sm font-medium hover:bg-accent">View Dashboard</Link>
          </div>
        </div>
      </section>

      <AuthSection />

      <section className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Report Symptoms", to: "/report", desc: "Quickly log patient cases with offline support." },
          { title: "Water Quality", to: "/water", desc: "Input pH, turbidity, contamination, or simulate IoT readings." },
          { title: "Alerts", to: "/alerts", desc: "Color-coded outbreak risk based on rules and data." },
          { title: "Dashboard", to: "/dashboard", desc: "Map, charts, and table of cases over time." },
          { title: "Education", to: "/education", desc: "Hygiene tips, boiling water guidance, and multilingual content." },
          { title: "Community Wall", to: "/community", desc: "Local updates from ASHA workers and villagers." },
        ].map((c) => (
          <Link key={c.title} to={c.to} className="group rounded-xl border bg-card p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between">
              <h3 className="text-base font-semibold">{c.title}</h3>
              <span className="rounded-md bg-teal-100 px-2 py-0.5 text-xs text-teal-700">Go</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{c.desc}</p>
            <div className="mt-3 text-sm font-medium text-primary group-hover:underline">Open →</div>
          </Link>
        ))}
      </section>

      <section className="mx-auto mt-12 max-w-5xl rounded-xl border bg-gradient-to-br from-white to-teal-50 p-6 shadow-sm">
        <h2 className="text-lg font-semibold">How it works</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Field health workers report symptoms and water readings.</li>
          <li>Data is saved locally if offline and syncs when online.</li>
          <li>Simple rules trigger village-level alerts for early action.</li>
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          {totalReportsCount() >= 3 && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-medium text-emerald-700">🏅 Hygiene Hero</span>
          )}
          {totalWaterCount() >= 3 && (
            <span className="rounded-full bg-sky-100 px-2.5 py-1 font-medium text-sky-700">🌟 Water Guardian</span>
          )}
          {totalReportsCount() < 3 && totalWaterCount() < 3 && (
            <span className="text-muted-foreground">Submit reports and water readings to earn badges.</span>
          )}
        </div>
      </section>
    </div>
  );
}
