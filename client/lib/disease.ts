export type InputSample = {
  pH: number;
  turbidity: number;
  monsoon: boolean;
  bacteria: boolean;
  temperature: number;
};

export type Disease = "Cholera" | "Typhoid" | "Diarrhoea" | "None";

export function classifyDisease(s: InputSample): Disease {
  const ph = s.pH;
  const t = s.turbidity;
  const mon = s.monsoon;
  const bac = s.bacteria;
  const temp = s.temperature;

  if (bac && mon && (t >= 60 || (t >= 55 && temp >= 31)) && temp >= 30 && ph >= 7.8) return "Cholera";
  if (bac && mon && t >= 45 && t <= 60 && temp >= 29 && ph >= 7.1 && ph <= 7.6) return "Typhoid";
  if (bac && !mon && t >= 25 && t <= 45 && ph < 7.1 && temp >= 24 && temp <= 29) return "Diarrhoea";
  return "None";
}
