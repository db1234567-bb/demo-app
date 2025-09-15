import { useState } from "react";

const content = {
  en: {
    title: "Hygiene & Safe Water",
    points: [
      "Wash hands with soap for 20 seconds before eating and after using the toilet.",
      "Boil water for at least 1 minute before drinking during outbreaks.",
      "Use clean containers with lids to store drinking water.",
      "Keep toilets and surroundings clean; avoid open defecation.",
      "Report symptoms early to prevent spread in the community.",
    ],
  },
  as: {
    title: "স্বাস্থ্য সুৰক্ষা আৰু পৰিষ্কাৰ পানী (Assamese placeholder)",
    points: [
      "হাত চাবোনেৰে ২০ ছেকেণ্ড ধৰি ধোৱা।",
      "ৰোগ বিস্তাৰ সময়ত পানী ১ মিনিটতো বতাহাব।",
      "ঢাকনি থকা পৰিষ্কাৰ ভাঁড়ত পানী সঞ্চয় কৰক।",
      "শৌচালয় আৰু আজুবুজু পৰিষ্কাৰ ৰাখক।",
      "লক্ষণ দেখা দিলে তৎক্ষণাত জনাওক।",
    ],
  },
  hi: {
    title: "स्वच्छता और सुरक्षित पानी (Hindi placeholder)",
    points: [
      "खाने से पहले और शौच के बाद 20 सेकंड साबुन से हाथ धोएँ।",
      "फैली बीमारी के दौरान पानी को कम से कम 1 मिनट उबालें।",
      "पीने का पानी ढक्कन वाले साफ बर्तन में रखें।",
      "शौचालय और आसपास सफाई रखें; खुले में शौच न करें।",
      "लक्षण दिखें तो जल्दी रिपोर्ट करें।",
    ],
  },
};

type Lang = keyof typeof content;

export default function EducationPage() {
  const [lang, setLang] = useState<Lang>("en");

  const current = content[lang];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Education</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setLang("en")} className={`rounded-md border px-3 py-1.5 text-sm ${lang === "en" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>English</button>
          <button onClick={() => setLang("as")} className={`rounded-md border px-3 py-1.5 text-sm ${lang === "as" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>Assamese</button>
          <button onClick={() => setLang("hi")} className={`rounded-md border px-3 py-1.5 text-sm ${lang === "hi" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>Hindi</button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="text-lg font-semibold">{current.title}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          {current.points.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
