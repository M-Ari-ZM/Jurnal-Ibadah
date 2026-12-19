import { FARDHU_ITEMS, formatTodayLabel, getTodayKey } from "./utils.js";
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
  renderQuranList
} from "./ui.js";
import { registerPWA } from "./pwa.js";

const todayKey = getTodayKey();

const els = {
  todayDateLabel: document.getElementById("todayDateLabel"),
  fardhuCircleWrap: document.getElementById("fardhuCircleWrap"),
  quranForm: document.getElementById("quranForm"),
  surahInput: document.getElementById("surahInput"),
  ayatInput: document.getElementById("ayatInput"),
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

els.quranForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const surah = els.surahInput.value.trim();
  const ayat = els.ayatInput.value.trim();
  if (!surah || !ayat) return;

  const current = getDayData(todayKey);
  current.quran.push({ surah, ayat });
  saveDayData(todayKey, current);

  els.surahInput.value = "";
  els.ayatInput.value = "";
  els.surahInput.focus();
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
render();
