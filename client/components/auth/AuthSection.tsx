import { useState } from "react";
import { useAuth } from "@/lib/auth";

export default function AuthSection() {
  const { user, login, register, logout } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "signup") {
        await register(name, email, password);
        await login(email, password);
      } else {
        await login(email, password);
      }
      setName(""); setEmail(""); setPassword("");
    } catch (err: any) {
      setError(err?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <section id="login" className="mx-auto max-w-5xl pb-8">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Signed in as</div>
              <div className="text-lg font-semibold">{user.name}</div>
            </div>
            <button onClick={() => logout()} className="rounded-md border px-3 py-2 text-sm hover:bg-accent">Logout</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="login" className="mx-auto max-w-5xl pb-8">
      <div className="grid gap-4 rounded-xl border bg-card p-5 shadow-sm sm:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold">Login / Register</h2>
          <p className="mt-1 text-sm text-muted-foreground">Create an account or sign in to personalize alerts.</p>
        </div>
        <form onSubmit={onSubmit} className="grid gap-3">
          {mode === "signup" && (
            <div className="grid gap-1">
              <label className="text-xs text-muted-foreground">Name</label>
              <input className="h-10 rounded-md border bg-background px-3" value={name} onChange={(e)=>setName(e.target.value)} required />
            </div>
          )}
          <div className="grid gap-1">
            <label className="text-xs text-muted-foreground">Email</label>
            <input type="email" className="h-10 rounded-md border bg-background px-3" value={email} onChange={(e)=>setEmail(e.target.value)} required />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-muted-foreground">Password</label>
            <input type="password" className="h-10 rounded-md border bg-background px-3" value={password} onChange={(e)=>setPassword(e.target.value)} required minLength={6} />
          </div>
          {error && <div className="rounded-md border border-destructive bg-destructive/10 p-2 text-xs text-destructive">{error}</div>}
          <div className="flex items-center justify-between">
            <button type="button" onClick={()=>setMode(mode==="login"?"signup":"login")} className="text-xs underline">
              {mode === "login" ? "Need an account? Register" : "Have an account? Login"}
            </button>
            <button disabled={busy} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">
              {busy ? "Please wait..." : mode === "login" ? "Login" : "Register"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
