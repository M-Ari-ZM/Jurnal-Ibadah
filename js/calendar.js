import { toDateKey } from "./utils.js";

function hasRecordedIbadah(record) {
  if (!record || typeof record !== "object") return false;
  const fardhuCount = Object.values(record.fardhu || {}).filter(Boolean).length;
  const rawatibCount = Object.values(record.rawatib || {}).filter(Boolean).length;
  const quranCount = Array.isArray(record.quran) ? record.quran.length : 0;
  return fardhuCount + rawatibCount + quranCount > 0;
}

export function renderCalendar({
  container,
  monthLabelEl,
  currentMonthDate,
  selectedDateKey,
  allRecords,
  onSelectDate
}) {
  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const todayKey = toDateKey(new Date());

  monthLabelEl.textContent = currentMonthDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric"
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  container.innerHTML = "";

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "cal-day empty";
    container.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = toDateKey(new Date(year, month, day));
    const record = allRecords[dateKey];
    const hasData = hasRecordedIbadah(record);
    const fardhuCount = record
      ? Object.values(record.fardhu || {}).filter(Boolean).length
      : 0;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cal-day";
    if (dateKey === selectedDateKey) btn.classList.add("selected");
    if (dateKey === todayKey) btn.classList.add("today");
    if (hasData) btn.classList.add("has-data");

    const num = document.createElement("span");
    num.className = "cal-day-num";
    num.textContent = String(day);
    btn.appendChild(num);

    if (hasData) {
      const dot = document.createElement("span");
      dot.className = fardhuCount === 5 ? "cal-dot full" : "cal-dot";
      dot.setAttribute("aria-hidden", "true");
      btn.appendChild(dot);
    }

    btn.setAttribute("aria-label", `${day} ${monthLabelEl.textContent}`);
    btn.setAttribute("aria-pressed", String(dateKey === selectedDateKey));
    btn.addEventListener("click", () => onSelectDate(dateKey));
    container.appendChild(btn);
  }
}
