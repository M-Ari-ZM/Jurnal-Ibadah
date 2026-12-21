export const FARDHU_ITEMS = [
  {
    id: "subuh",
    label: "Subuh",
    startHour: 4,
    startMinute: 30,
    qobliyah: "qobliyah_subuh",
    badiyah: null,
  },
  {
    id: "dzuhur",
    label: "Dzuhur",
    startHour: 12,
    startMinute: 0,
    qobliyah: "qobliyah_dzuhur",
    badiyah: "badiyah_dzuhur",
  },
  {
    id: "ashar",
    label: "Ashar",
    startHour: 15,
    startMinute: 15,
    qobliyah: "qobliyah_ashar",
    badiyah: null,
  },
  {
    id: "maghrib",
    label: "Maghrib",
    startHour: 18,
    startMinute: 0,
    qobliyah: "qobliyah_maghrib",
    badiyah: "badiyah_maghrib",
  },
  {
    id: "isya",
    label: "Isya",
    startHour: 19,
    startMinute: 15,
    qobliyah: "qobliyah_isya",
    badiyah: "badiyah_isya",
  },
];

export const RAWATIB_ITEMS = [
  { id: "qobliyah_subuh", label: "Qobliyah Subuh" },
  { id: "qobliyah_dzuhur", label: "Qobliyah Dzuhur" },
  { id: "badiyah_dzuhur", label: "Ba'diyah Dzuhur" },
  { id: "qobliyah_ashar", label: "Qobliyah Ashar" },
  { id: "qobliyah_maghrib", label: "Qobliyah Maghrib" },
  { id: "badiyah_maghrib", label: "Ba'diyah Maghrib" },
  { id: "qobliyah_isya", label: "Qobliyah Isya" },
  { id: "badiyah_isya", label: "Ba'diyah Isya" },
];

export function getEffectivePrayerTime(item, customTimes = {}) {
  const custom = customTimes[item.id];
  if (custom && typeof custom === "string" && custom.includes(":")) {
    const [h, m] = custom.split(":").map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      return { hour: h, minute: m };
    }
  }
  return { hour: item.startHour, minute: item.startMinute };
}

export function isPrayerTimeReached(item, customTimes = {}, now = new Date()) {
  const { hour, minute } = getEffectivePrayerTime(item, customTimes);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = hour * 60 + minute;
  return currentMinutes >= targetMinutes;
}

export function formatPrayerTime(item, customTimes = {}) {
  const { hour, minute } = getEffectivePrayerTime(item, customTimes);
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function getTodayKey() {
  return toDateKey(new Date());
}

export function formatDateLong(key) {
  return fromDateKey(key).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatTodayLabel() {
  return formatDateLong(getTodayKey());
}
