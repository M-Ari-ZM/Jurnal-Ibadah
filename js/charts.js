import { addDays, fromDateKey } from "./utils.js";

let chartInstance = null;

export function renderWeeklyChart(canvas, selectedDateKey, allRecords) {
  if (typeof Chart === "undefined" || !canvas) return;

  const labels = [];
  const wajibData = [];
  const sunnahData = [];

  for (let i = 6; i >= 0; i--) {
    const key = addDays(selectedDateKey, -i);
    const date = fromDateKey(key);
    labels.push(
      date.toLocaleDateString("id-ID", { weekday: "short", day: "numeric" })
    );
    const rec = allRecords[key] || { wajib: {}, sunnah: {} };
    wajibData.push(Object.values(rec.wajib || {}).filter(Boolean).length);
    sunnahData.push(Object.values(rec.sunnah || {}).filter(Boolean).length);
  }

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Sholat Wajib",
          data: wajibData,
          backgroundColor: "#16a34a",
          borderRadius: 6
        },
        {
          label: "Ibadah Sunnah",
          data: sunnahData,
          backgroundColor: "#0d9488",
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        }
      },
      plugins: {
        legend: {
          position: "bottom"
        }
      }
    }
  });
}
