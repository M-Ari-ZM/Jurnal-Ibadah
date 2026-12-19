const STORAGE_KEY = "jurnal_ibadah_simple_v1";
const PRAYER_TIMES_KEY = "jurnal_ibadah_prayer_times_v1";

function loadAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getDayData(dateKey) {
  const all = loadAll();
  return (
    all[dateKey] || {
      fardhu: {},
      rawatib: {},
      quran: []
    }
  );
}

export function saveDayData(dateKey, data) {
  const all = loadAll();
  all[dateKey] = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function getCustomPrayerTimes() {
  try {
    const raw = localStorage.getItem(PRAYER_TIMES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCustomPrayerTimes(times) {
  localStorage.setItem(PRAYER_TIMES_KEY, JSON.stringify(times));
}
