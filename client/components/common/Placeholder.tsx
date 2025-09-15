import { Link } from "react-router-dom";

export default function Placeholder({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 text-muted-foreground">
        {description || "This section is not ready yet. Continue prompting to generate it next."}
      </p>
      <div className="mt-6 inline-flex items-center gap-3">
        <Link to="/report" className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90">Report Symptoms</Link>
        <Link to="/" className="rounded-md border px-4 py-2 hover:bg-accent">Back Home</Link>
      </div>
    </div>
  );
}
