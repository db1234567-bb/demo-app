export type Lang = "en" | "as" | "hi";

export type Lang = "en" | "as" | "hi" | "bn";

const LANG_KEY = "sch_lang";

let currentLang: Lang = (localStorage.getItem(LANG_KEY) as Lang | null) ?? "en";
const listeners = new Set<() => void>();

export function getLang(): Lang {
  return currentLang;
}

export function setLang(lang: Lang) {
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
  listeners.forEach((l) => l());
}

export const translations = {
  en: {
    tagline: "Saving Lives with Early Detection",
    nav: {
      home: "Home",
      report: "Report Symptoms",
      water: "Water Quality",
      alerts: "Alerts",
      dashboard: "Dashboard",
      education: "Education",
      community: "Community Wall",
    },
    symptoms: { Diarrhea: "Diarrhea", Fever: "Fever", Vomiting: "Vomiting", Jaundice: "Jaundice" },
    waterStatus: { safe: "Safe", risky: "Risky", unsafe: "Unsafe" },
  },
  as: {
    tagline: "আগত বিপদ আগতেই সাৱধানতা",
    nav: {
      home: "ঘৰ",
      report: "লক্ষণ জনাওক",
      water: "পানীৰ গুণমান",
      alerts: "সতর্কতা",
      dashboard: "ডেশ্বব’ৰ্ড",
      education: "শিক্ষা",
      community: "কমিউনিটি ৱ’ল",
    },
    symptoms: { Diarrhea: "ডায়েৰিয়া", Fever: "জ্বৰ", Vomiting: "বমি", Jaundice: "জণ্ডিস" },
    waterStatus: { safe: "সুৰক্ষিত", risky: "বিপজ্জনক", unsafe: "অসুৰক্ষিত" },
  },
  hi: {
    tagline: "शुरुआती पहचान से जीवन बचाएँ",
    nav: {
      home: "मुखपृष्ठ",
      report: "लक्षण दर्ज करें",
      water: "जल गुणवत्ता",
      alerts: "चेतावनी",
      dashboard: "डैशबोर्ड",
      education: "शिक्षा",
      community: "समुदाय दीवार",
    },
    symptoms: { Diarrhea: "दस्त", Fever: "बुखार", Vomiting: "उल्टी", Jaundice: "পीलिया" },
    waterStatus: { safe: "सुरक्षित", risky: "जोखिम", unsafe: "असुरक्षित" },
  },
  bn: {
    tagline: "আগাম শনাক্তে জীবন বাঁচে",
    nav: {
      home: "হোম",
      report: "লক্ষণ জানাও",
      water: "জলের মান",
      alerts: "সতর্কতা",
      dashboard: "ড্যাশবোর্ড",
      education: "শিক্ষা",
      community: "কমিউনিটি ওয়াল",
    },
    symptoms: { Diarrhea: "ডায়রিয়া", Fever: "জ্বর", Vomiting: "বমি", Jaundice: "জন্ডিস" },
    waterStatus: { safe: "নিরাপদ", risky: "ঝুঁকিপূর্ণ", unsafe: "অনিরাপদ" },
  },
} as const;

export function t(lang: Lang) {
  return translations[lang];
}

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function useI18n() {
  const lang = useSyncExternalStore(
    subscribe,
    () => getLang(),
    () => "en",
  );
  return {
    lang,
    setLang,
    t: translations[lang],
  };
}
