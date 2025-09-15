import { useState } from "react";

interface Post { id: string; name: string; village: string; message: string; createdAt: string }
const POSTS_KEY = "sch_posts";
function readPosts(): Post[] { try { return JSON.parse(localStorage.getItem(POSTS_KEY) || "[]"); } catch { return []; } }
function writePosts(p: Post[]) { localStorage.setItem(POSTS_KEY, JSON.stringify(p)); }

export default function CommunityWallPage() {
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [message, setMessage] = useState("");
  const [posts, setPosts] = useState<Post[]>(readPosts());

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!message || !village) return;
    const post: Post = { id: crypto.randomUUID(), name: name || "Anonymous", village, message, createdAt: new Date().toISOString() };
    const list = [post, ...posts];
    setPosts(list);
    writePosts(list);
    setMessage("");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Community Wall</h1>
      <form onSubmit={submit} className="grid gap-3 rounded-lg border bg-card p-4 shadow-sm">
        <div className="grid gap-2 sm:grid-cols-3">
          <input className="h-10 rounded-md border bg-background px-3" placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
          <input required className="h-10 rounded-md border bg-background px-3 sm:col-span-2" placeholder="Village" value={village} onChange={(e) => setVillage(e.target.value)} />
        </div>
        <textarea required className="min-h-24 rounded-md border bg-background px-3 py-2" placeholder="Share updates: 'Need clean water here' or 'Medicine received'" value={message} onChange={(e) => setMessage(e.target.value)} />
        <div className="flex justify-end"><button className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90">Post</button></div>
      </form>

      <div className="mt-6 space-y-3">
        {posts.length === 0 && <div className="text-sm text-muted-foreground">No posts yet.</div>}
        {posts.map((p) => (
          <div key={p.id} className="rounded-lg border bg-white/70 p-4 shadow-sm">
            <div className="flex items-center justify-between text-sm">
              <div className="font-medium">{p.name}</div>
              <div className="text-muted-foreground">{p.village} • {new Date(p.createdAt).toLocaleString()}</div>
            </div>
            <p className="mt-2 text-sm">{p.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
