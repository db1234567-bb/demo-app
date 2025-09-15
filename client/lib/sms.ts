export type SMSLog = {
  id: string;
  to: string;
  message: string;
  createdAt: string; // ISO
  status: "SIMULATED";
};

const SMS_KEY = "sch_sms_logs";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readSMSLogs(): SMSLog[] {
  return safeParse(localStorage.getItem(SMS_KEY), [] as SMSLog[]);
}

export function writeSMSLogs(list: SMSLog[]) {
  localStorage.setItem(SMS_KEY, JSON.stringify(list));
}

export async function sendSMS(to: string, message: string): Promise<SMSLog> {
  const log: SMSLog = {
    id: crypto.randomUUID(),
    to,
    message,
    createdAt: new Date().toISOString(),
    status: "SIMULATED",
  };
  const list = readSMSLogs();
  list.unshift(log);
  writeSMSLogs(list);
  await new Promise((r) => setTimeout(r, 200));
  return log;
}

export function clearSMSLogs() {
  writeSMSLogs([]);
}
