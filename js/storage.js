const STORAGE_KEY = "jurnal_ibadah_simple_v1";
const PRAYER_TIMES_KEY = "jurnal_ibadah_prayer_times_v1";

export function loadAllRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function getDayData(dateKey) {
  const all = loadAllRecords();
  const entry = all[dateKey];
  if (!entry || typeof entry !== "object") {
    return { fardhu: {}, rawatib: {}, qada: {}, quran: [] };
  }
  return {
    fardhu: entry.fardhu && typeof entry.fardhu === "object" ? entry.fardhu : {},
    rawatib: entry.rawatib && typeof entry.rawatib === "object" ? entry.rawatib : {},
    qada: entry.qada && typeof entry.qada === "object" ? entry.qada : {},
    quran: Array.isArray(entry.quran) ? entry.quran : []
  };
}

export function saveDayData(dateKey, data) {
  try {
    const all = loadAllRecords();
    all[dateKey] = data;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function getCustomPrayerTimes() {
  try {
    const raw = localStorage.getItem(PRAYER_TIMES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomPrayerTimes(times) {
  try {
    localStorage.setItem(PRAYER_TIMES_KEY, JSON.stringify(times));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
