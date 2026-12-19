import { FARDHU_ITEMS, formatTodayLabel, getTodayKey } from "./utils.js";
import { SURAHS } from "./surahs.js";
import {
  getCustomPrayerTimes,
  getDayData,
  saveCustomPrayerTimes,
  saveDayData
} from "./storage.js";
import {
  renderDoneList,
  renderFardhuCircle,
  renderPrayerTimeInputs,
  renderQuranList,
  renderSurahSelect
} from "./ui.js";
import { registerPWA } from "./pwa.js";

const todayKey = getTodayKey();

const els = {
  todayDateLabel: document.getElementById("todayDateLabel"),
  fardhuCircleWrap: document.getElementById("fardhuCircleWrap"),
  quranForm: document.getElementById("quranForm"),
  surahSelect: document.getElementById("surahSelect"),
  ayatStartInput: document.getElementById("ayatStartInput"),
  ayatEndInput: document.getElementById("ayatEndInput"),
  quranList: document.getElementById("quranList"),
  doneList: document.getElementById("doneList"),
  btnPrayerSettings: document.getElementById("btnPrayerSettings"),
  prayerSettingsModal: document.getElementById("prayerSettingsModal"),
  btnCloseModal: document.getElementById("btnCloseModal"),
  prayerSettingsForm: document.getElementById("prayerSettingsForm"),
  prayerTimeInputs: document.getElementById("prayerTimeInputs"),
  btnResetPrayerTimes: document.getElementById("btnResetPrayerTimes")
};

function render() {
  const data = getDayData(todayKey);
  const customTimes = getCustomPrayerTimes();
  els.todayDateLabel.textContent = formatTodayLabel();

  renderFardhuCircle({
    container: els.fardhuCircleWrap,
    data,
    customTimes,
    onCompleteFardhu: (id) => {
      const current = getDayData(todayKey);
      current.fardhu[id] = true;
      saveDayData(todayKey, current);
      render();
    },
    onToggleRawatib: (id) => {
      const current = getDayData(todayKey);
      current.rawatib[id] = !current.rawatib[id];
      saveDayData(todayKey, current);
      render();
    }
  });

  renderQuranList(els.quranList, data.quran, (index) => {
    const current = getDayData(todayKey);
    current.quran.splice(index, 1);
    saveDayData(todayKey, current);
    render();
  });

  renderDoneList(els.doneList, data);
}

function updateAyatBounds() {
  const surahNum = Number(els.surahSelect.value);
  const surah = SURAHS.find((s) => s.number === surahNum) || SURAHS[0];
  els.ayatStartInput.max = String(surah.totalAyat);
  els.ayatEndInput.max = String(surah.totalAyat);
  els.ayatStartInput.placeholder = "1";
  els.ayatEndInput.placeholder = String(surah.totalAyat);
}

els.surahSelect.addEventListener("change", updateAyatBounds);

els.quranForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const surahNum = Number(els.surahSelect.value);
  const surah = SURAHS.find((s) => s.number === surahNum);
  const start = Number(els.ayatStartInput.value);
  const end = Number(els.ayatEndInput.value);

  if (!surah || start < 1 || end < start || end > surah.totalAyat) {
    alert(`Rentang ayat harus antara 1 sampai ${surah ? surah.totalAyat : 1}, dan Ayat Akhir >= Ayat Mulai.`);
    return;
  }

  const ayatLabel = start === end ? String(start) : `${start}-${end}`;
  const current = getDayData(todayKey);
  current.quran.push({ surah: surah.name, ayat: ayatLabel });
  saveDayData(todayKey, current);

  els.ayatStartInput.value = "";
  els.ayatEndInput.value = "";
  els.ayatStartInput.focus();
  render();
});

els.btnPrayerSettings.addEventListener("click", () => {
  renderPrayerTimeInputs(els.prayerTimeInputs, getCustomPrayerTimes());
  els.prayerSettingsModal.classList.remove("hidden");
});

els.btnCloseModal.addEventListener("click", () => {
  els.prayerSettingsModal.classList.add("hidden");
});

els.prayerSettingsModal.addEventListener("click", (e) => {
  if (e.target === els.prayerSettingsModal) {
    els.prayerSettingsModal.classList.add("hidden");
  }
});

els.prayerSettingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const updated = {};
  FARDHU_ITEMS.forEach((item) => {
    const input = document.getElementById(`time_${item.id}`);
    if (input && input.value) {
      updated[item.id] = input.value;
    }
  });
  saveCustomPrayerTimes(updated);
  els.prayerSettingsModal.classList.add("hidden");
  render();
});

els.btnResetPrayerTimes.addEventListener("click", () => {
  saveCustomPrayerTimes({});
  renderPrayerTimeInputs(els.prayerTimeInputs, {});
  render();
});

registerPWA();
renderSurahSelect(els.surahSelect);
updateAyatBounds();
render();
