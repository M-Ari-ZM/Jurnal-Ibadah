import { toDateKey } from "./utils.js";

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
    const wajibCount = record
      ? Object.values(record.wajib || {}).filter(Boolean).length
      : 0;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cal-day";
    if (dateKey === selectedDateKey) btn.classList.add("selected");
    if (dateKey === todayKey) btn.classList.add("today");

    const num = document.createElement("span");
    num.textContent = day;
    btn.appendChild(num);

    if (wajibCount > 0) {
      const dot = document.createElement("span");
      dot.className = "cal-dot";
      dot.title = `${wajibCount}/5 sholat wajib`;
      btn.appendChild(dot);
    }

    btn.addEventListener("click", () => onSelectDate(dateKey));
    container.appendChild(btn);
  }
}
