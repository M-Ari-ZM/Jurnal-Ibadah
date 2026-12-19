const STORAGE_KEY = "jurnal_ibadah_simple_v1";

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
