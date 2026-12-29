export type DayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
export type DayHours = { open: boolean; from: string; to: string };
export type WorkingHours = Partial<Record<DayKey, DayHours>>;

export const DAY_KEYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export const DAY_LABELS: Record<DayKey, string> = {
  sun: "الأحد",
  mon: "الاثنين",
  tue: "الثلاثاء",
  wed: "الأربعاء",
  thu: "الخميس",
  fri: "الجمعة",
  sat: "السبت",
};

export function defaultWorkingHours(): WorkingHours {
  const out: WorkingHours = {};
  DAY_KEYS.forEach((dk) => {
    out[dk] = { open: true, from: "09:00", to: "21:00" };
  });
  return out;
}

function toMinutes(t: string): number {
  const [h, m] = (t || "0:0").split(":").map((x) => parseInt(x, 10) || 0);
  return h * 60 + m;
}

export function normalizeWorkingHours(raw: any): WorkingHours {
  const base = defaultWorkingHours();
  if (!raw || typeof raw !== "object") return base;
  const out: WorkingHours = { ...base };
  DAY_KEYS.forEach((dk) => {
    const d = raw[dk];
    if (d && typeof d === "object") {
      out[dk] = {
        open: !!d.open,
        from: typeof d.from === "string" && d.from ? d.from : "09:00",
        to: typeof d.to === "string" && d.to ? d.to : "21:00",
      };
    }
  });
  return out;
}

const WD_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function getNowInDamascus(): { dayKey: DayKey; minutes: number } {
  try {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Damascus",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    const parts = fmt.formatToParts(new Date());
    const wd = parts.find((p) => p.type === "weekday")?.value || "Sun";
    let hour = parseInt(parts.find((p) => p.type === "hour")?.value || "0", 10);
    const minute = parseInt(parts.find((p) => p.type === "minute")?.value || "0", 10);
    if (hour === 24) hour = 0;
    const idx = Math.max(0, WD_EN.indexOf(wd));
    return { dayKey: DAY_KEYS[idx], minutes: hour * 60 + minute };
  } catch {
    const d = new Date();
    return { dayKey: DAY_KEYS[d.getDay()], minutes: d.getHours() * 60 + d.getMinutes() };
  }
}

export function isStoreOpenNow(hours: WorkingHours | null | undefined, enabled: boolean): { open: boolean } {
  if (!enabled || !hours) return { open: false };
  const { dayKey, minutes } = getNowInDamascus();
  const d = hours[dayKey];
  if (!d || !d.open) return { open: false };
  const from = toMinutes(d.from);
  const to = toMinutes(d.to);
  if (to > from) return { open: minutes >= from && minutes < to };
  return { open: minutes >= from || minutes < to };
}

export function formatTime12(t: string): string {
  const [hStr, mStr] = (t || "0:0").split(":");
  let h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  if (h < 0) h = 0;
  if (h > 23) h = h % 24;
  const suffix = h < 12 ? "صباحاً" : "مساءً";
  let h12 = h % 12;
  if (h12 === 0) h12 = 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

