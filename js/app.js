import {
  FARDHU_ITEMS,
  formatDateLong,
  formatTodayLabel,
  fromDateKey,
  getTodayKey
} from "./utils.js";
import { SURAHS } from "./surahs.js";
import {
  getCustomPrayerTimes,
  getDayData,
  loadAllRecords,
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
import { renderCalendar } from "./calendar.js";
import { registerPWA } from "./pwa.js";

const state = {
  mode: "today", // "today" | "all"
  selectedDateKey: getTodayKey(),
  calendarMonthDate: new Date()
};

const els = {
  todayDateLabel: document.getElementById("todayDateLabel"),
  btnModeToday: document.getElementById("btnModeToday"),
  btnModeAll: document.getElementById("btnModeAll"),
  dailyView: document.getElementById("dailyView"),
  allDataView: document.getElementById("allDataView"),
  fardhuCircleWrap: document.getElementById("fardhuCircleWrap"),
  quranForm: document.getElementById("quranForm"),
  surahSelect: document.getElementById("surahSelect"),
  ayatStartInput: document.getElementById("ayatStartInput"),
  ayatEndInput: document.getElementById("ayatEndInput"),
  quranList: document.getElementById("quranList"),
  doneList: document.getElementById("doneList"),
  calendarMonthLabel: document.getElementById("calendarMonthLabel"),
  calendarGrid: document.getElementById("calendarGrid"),
  btnPrevMonth: document.getElementById("btnPrevMonth"),
  btnNextMonth: document.getElementById("btnNextMonth"),
  selectedDateLabel: document.getElementById("selectedDateLabel"),
  historyDoneList: document.getElementById("historyDoneList"),
  btnPrayerSettings: document.getElementById("btnPrayerSettings"),
  prayerSettingsModal: document.getElementById("prayerSettingsModal"),
  btnCloseModal: document.getElementById("btnCloseModal"),
  prayerSettingsForm: document.getElementById("prayerSettingsForm"),
  prayerTimeInputs: document.getElementById("prayerTimeInputs"),
  btnResetPrayerTimes: document.getElementById("btnResetPrayerTimes")
};

function renderTodayView() {
  const todayKey = getTodayKey();
  const data = getDayData(todayKey);
  const customTimes = getCustomPrayerTimes();
  els.todayDateLabel.textContent = formatTodayLabel();

  renderFardhuCircle({
    container: els.fardhuCircleWrap,
    data,
    customTimes,
    onCompleteFardhu: (id) => {
      const key = getTodayKey();
      const current = getDayData(key);
      current.fardhu[id] = true;
      saveDayData(key, current);
      render();
    },
    onCompleteQada: (id) => {
      const key = getTodayKey();
      const current = getDayData(key);
      current.fardhu[id] = true;
      current.qada[id] = true;
      saveDayData(key, current);
      render();
    },
    onToggleRawatib: (id) => {
      const key = getTodayKey();
      const current = getDayData(key);
      current.rawatib[id] = !current.rawatib[id];
      saveDayData(key, current);
      render();
    }
  });

  renderQuranList(els.quranList, data.quran, (index) => {
    const key = getTodayKey();
    const current = getDayData(key);
    current.quran.splice(index, 1);
    saveDayData(key, current);
    render();
  });

  renderDoneList(els.doneList, data);
}

function renderAllDataView() {
  const allRecords = loadAllRecords();
  renderCalendar({
    container: els.calendarGrid,
    monthLabelEl: els.calendarMonthLabel,
    currentMonthDate: state.calendarMonthDate,
    selectedDateKey: state.selectedDateKey,
    allRecords,
    onSelectDate: (dateKey) => {
      state.selectedDateKey = dateKey;
      state.calendarMonthDate = fromDateKey(dateKey);
      renderAllDataView();
    }
  });

  const selectedData = getDayData(state.selectedDateKey);
  els.selectedDateLabel.textContent = formatDateLong(state.selectedDateKey);
  renderDoneList(
    els.historyDoneList,
    selectedData,
    "Belum ada ibadah yang dicatat pada tanggal ini."
  );
}

function render() {
  renderTodayView();
  if (state.mode === "all") {
    renderAllDataView();
  }
}

function setMode(mode) {
  state.mode = mode;
  const isToday = mode === "today";
  els.btnModeToday.classList.toggle("active", isToday);
  els.btnModeToday.setAttribute("aria-selected", String(isToday));
  els.btnModeAll.classList.toggle("active", !isToday);
  els.btnModeAll.setAttribute("aria-selected", String(!isToday));
  els.dailyView.classList.toggle("hidden", !isToday);
  els.allDataView.classList.toggle("hidden", isToday);

  if (!isToday) {
    renderAllDataView();
  } else {
    renderTodayView();
  }
}

function updateAyatBounds() {
  const surahNum = Number(els.surahSelect.value);
  const surah = SURAHS.find((s) => s.number === surahNum) || SURAHS[0];
  els.ayatStartInput.max = String(surah.totalAyat);
  els.ayatEndInput.max = String(surah.totalAyat);
  els.ayatStartInput.placeholder = "1";
  els.ayatEndInput.placeholder = String(surah.totalAyat);
}

function closeSettingsModal() {
  els.prayerSettingsModal.classList.add("hidden");
}

els.btnModeToday.addEventListener("click", () => setMode("today"));
els.btnModeAll.addEventListener("click", () => setMode("all"));

els.btnPrevMonth.addEventListener("click", () => {
  state.calendarMonthDate = new Date(
    state.calendarMonthDate.getFullYear(),
    state.calendarMonthDate.getMonth() - 1,
    1
  );
  renderAllDataView();
});

els.btnNextMonth.addEventListener("click", () => {
  state.calendarMonthDate = new Date(
    state.calendarMonthDate.getFullYear(),
    state.calendarMonthDate.getMonth() + 1,
    1
  );
  renderAllDataView();
});

els.surahSelect.addEventListener("change", updateAyatBounds);

els.quranForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const surahNum = Number(els.surahSelect.value);
  const surah = SURAHS.find((s) => s.number === surahNum);
  const start = Number(els.ayatStartInput.value);
  const end = Number(els.ayatEndInput.value);

  if (
    !surah ||
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 1 ||
    end < start ||
    end > surah.totalAyat
  ) {
    alert(
      `Rentang ayat harus bilangan bulat antara 1 sampai ${surah ? surah.totalAyat : 1}, dan Ayat Akhir >= Ayat Mulai.`
    );
    return;
  }

  const key = getTodayKey();
  const ayatLabel = start === end ? String(start) : `${start}-${end}`;
  const current = getDayData(key);
  current.quran.push({ surah: surah.name, ayat: ayatLabel });
  saveDayData(key, current);

  els.ayatStartInput.value = "";
  els.ayatEndInput.value = "";
  els.ayatStartInput.focus();
  render();
});

els.btnPrayerSettings.addEventListener("click", () => {
  renderPrayerTimeInputs(els.prayerTimeInputs, getCustomPrayerTimes());
  els.prayerSettingsModal.classList.remove("hidden");
});

els.btnCloseModal.addEventListener("click", closeSettingsModal);

els.prayerSettingsModal.addEventListener("click", (e) => {
  if (e.target === els.prayerSettingsModal) {
    closeSettingsModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !els.prayerSettingsModal.classList.contains("hidden")) {
    closeSettingsModal();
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
  closeSettingsModal();
  render();
});

els.btnResetPrayerTimes.addEventListener("click", () => {
  saveCustomPrayerTimes({});
  renderPrayerTimeInputs(els.prayerTimeInputs, {});
  render();
});

// Keep date and prayer time lock status fresh automatically
setInterval(() => {
  renderTodayView();
}, 30000);

registerPWA();
renderSurahSelect(els.surahSelect);
updateAyatBounds();
render();
