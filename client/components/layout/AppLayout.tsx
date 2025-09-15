import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Lang, useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [online, setOnline] = useState<boolean>(typeof navigator !== "undefined" ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const { lang, setLang, t } = useI18n();
  const { user, logout } = useAuth();
  const navItems = [
    { to: "/", label: t.nav.home },
    { to: "/report", label: t.nav.report },
    { to: "/water", label: t.nav.water },
    { to: "/alerts", label: t.nav.alerts },
    { to: "/dashboard", label: t.nav.dashboard },
    { to: "/education", label: t.nav.education },
    { to: "/community", label: t.nav.community },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/50 text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm">SC</span>
            <span className="text-lg sm:text-xl">Smart Community Health</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/80 hover:text-foreground hover:bg-accent"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {(["en","as","hi","bn"] as Lang[]).map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={cn(
                    "rounded-md border px-2 py-1 text-xs",
                    lang === code ? "bg-primary text-primary-foreground" : "hover:bg-accent",
                  )}
                  aria-label={`Set language ${code}`}
                >
                  {code === "en" ? "EN" : code === "as" ? "অসম" : code === "hi" ? "हिं" : "বাংলা"}
                </button>
              ))}
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                online ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700",
              )}
              title={online ? "Online" : "Offline - changes will sync later"}
            >
              <span className={cn("h-2 w-2 rounded-full", online ? "bg-green-500" : "bg-amber-500")} />
              {online ? "Online" : "Offline"}
            </span>
            {user ? (
              <button onClick={() => logout()} className="inline-flex items-center rounded-md border px-2.5 py-1 text-xs hover:bg-accent" title={`Logout ${user.name}`}>
                Logout
              </button>
            ) : (
              <Link to="/#login" className="inline-flex items-center rounded-md border px-2.5 py-1 text-xs hover:bg-accent">Login</Link>
            )}
          </div>
        </div>
        <div className="md:hidden border-t">
          <div className="container flex flex-wrap gap-2 py-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "px-3 py-1.5 rounded-md text-sm font-medium",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/80 hover:text-foreground hover:bg-accent"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </header>
      <main className="container py-8">{children}</main>
      <footer className="mt-16 border-t bg-background/60">
        <div className="container py-6 text-sm text-foreground/70">
          © {new Date().getFullYear()} Smart Community Health • Built for hackathon demo
        </div>
      </footer>
    </div>
  );
}

export default AppLayout;
