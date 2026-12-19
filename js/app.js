import { formatTodayLabel, getTodayKey } from "./utils.js";
import { getDayData, saveDayData } from "./storage.js";
import {
  renderDoneList,
  renderFardhuCircle,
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
  doneList: document.getElementById("doneList")
};

function render() {
  const data = getDayData(todayKey);
  els.todayDateLabel.textContent = formatTodayLabel();

  renderFardhuCircle({
    container: els.fardhuCircleWrap,
    data,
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

registerPWA();
render();
