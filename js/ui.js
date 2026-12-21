import { FARDHU_ITEMS, formatPrayerTime, isPrayerTimeReached } from "./utils.js";
import { SURAHS } from "./surahs.js";

function createRawatibCircle(
  label,
  rawatibId,
  isActive,
  isReady,
  onToggleRawatib
) {
  const slot = document.createElement("div");
  slot.className = "rawatib-slot";

  if (!rawatibId) {
    return slot;
  }

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `rawatib-circle-btn${isActive ? " active" : ""}${!isReady ? " locked" : ""}`;
  btn.disabled = !isReady;
  btn.setAttribute("aria-pressed", String(isActive));
  btn.innerHTML = `
    <span>${label}</span>
    <span>${isActive ? "✓" : ""}</span>
  `;
  if (isReady) {
    btn.addEventListener("click", () => onToggleRawatib(rawatibId));
  }

  slot.appendChild(btn);
  return slot;
}

function isPrayerGroupComplete(item, data) {
  const fardhuDone = Boolean(data.fardhu?.[item.id]);
  const qobliyahDone = !item.qobliyah || Boolean(data.rawatib?.[item.qobliyah]);
  const badiyahDone = !item.badiyah || Boolean(data.rawatib?.[item.badiyah]);
  return fardhuDone && qobliyahDone && badiyahDone;
}

function getCurrentPrayer(data, customTimes) {
  for (let i = 0; i < FARDHU_ITEMS.length; i++) {
    const item = FARDHU_ITEMS[i];
    if (isPrayerGroupComplete(item, data)) {
      continue;
    }
    const fardhuDone = Boolean(data.fardhu?.[item.id]);
    const nextItem = FARDHU_ITEMS[i + 1];
    if (fardhuDone && nextItem && isPrayerTimeReached(nextItem, customTimes)) {
      continue;
    }
    return item;
  }
  return null;
}

export function renderFardhuCircle({
  container,
  data,
  customTimes,
  onCompleteFardhu,
  onToggleRawatib
}) {
  container.innerHTML = "";

  const doneCount = FARDHU_ITEMS.filter((item) => data.fardhu?.[item.id]).length;
  const currentPrayer = getCurrentPrayer(data, customTimes);

  const row = document.createElement("div");
  row.className = "fardhu-row";

  const isReady = currentPrayer
    ? isPrayerTimeReached(currentPrayer, customTimes)
    : false;
  const currentFardhuDone = currentPrayer
    ? Boolean(data.fardhu?.[currentPrayer.id])
    : false;

  // Left slot: Qobliyah
  const qobliyahId = currentPrayer ? currentPrayer.qobliyah : null;
  const qobliyahActive = qobliyahId ? Boolean(data.rawatib?.[qobliyahId]) : false;
  row.appendChild(
    createRawatibCircle("Qobliyah", qobliyahId, qobliyahActive, isReady, onToggleRawatib)
  );

  // Center slot: Fardhu
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "fardhu-circle-btn";

  if (!currentPrayer) {
    btn.classList.add("completed");
    btn.disabled = true;
    btn.innerHTML = `
      <span class="fardhu-circle-name">Selesai</span>
      <span class="fardhu-circle-hint">Alhamdulillah 5/5</span>
    `;
  } else if (currentFardhuDone) {
    btn.classList.add("completed");
    btn.disabled = true;
    btn.innerHTML = `
      <span class="fardhu-circle-name">${currentPrayer.label}</span>
      <span class="fardhu-circle-hint">✓ Selesai</span>
    `;
  } else if (!isReady) {
    btn.classList.add("locked");
    btn.disabled = true;
    btn.innerHTML = `
      <span class="fardhu-circle-name">${currentPrayer.label}</span>
      <span class="fardhu-circle-hint">Mulai ${formatPrayerTime(currentPrayer, customTimes)}</span>
    `;
  } else {
    btn.innerHTML = `
      <span class="fardhu-circle-name">${currentPrayer.label}</span>
      <span class="fardhu-circle-hint">Ketuk jika sudah</span>
    `;
    btn.addEventListener("click", () => onCompleteFardhu(currentPrayer.id));
  }
  row.appendChild(btn);

  // Right slot: Ba'diyah
  const badiyahId = currentPrayer ? currentPrayer.badiyah : null;
  const badiyahActive = badiyahId ? Boolean(data.rawatib?.[badiyahId]) : false;
  row.appendChild(
    createRawatibCircle("Ba'diyah", badiyahId, badiyahActive, isReady, onToggleRawatib)
  );

  const progress = document.createElement("p");
  progress.className = "fardhu-progress-text";
  progress.textContent = `Selesai hari ini: ${doneCount} / ${FARDHU_ITEMS.length}`;

  container.appendChild(row);
  container.appendChild(progress);
}

export function renderQuranList(container, entries, onDelete) {
  container.innerHTML = "";

  if (!entries || entries.length === 0) {
    container.innerHTML = `<p class="card-subtitle">Belum ada bacaan Al-Qur'an yang dicatat hari ini.</p>`;
    return;
  }

  entries.forEach((entry, index) => {
    const item = document.createElement("div");
    item.className = "quran-item";
    item.innerHTML = `
      <div class="quran-info">
        <span>${entry.surah}</span>
        <span class="quran-ayat">· Ayat ${entry.ayat}</span>
      </div>
      <button type="button" class="btn-delete" aria-label="Hapus">Hapus</button>
    `;

    item
      .querySelector(".btn-delete")
      .addEventListener("click", () => onDelete(index));

    container.appendChild(item);
  });
}

export function renderDoneList(
  container,
  data,
  emptyText = "Belum ada ibadah yang dicatat hari ini."
) {
  container.innerHTML = "";
  const items = [];

  FARDHU_ITEMS.forEach((item) => {
    const fardhuDone = Boolean(data.fardhu?.[item.id]);
    const qobliyahDone = item.qobliyah && Boolean(data.rawatib?.[item.qobliyah]);
    const badiyahDone = item.badiyah && Boolean(data.rawatib?.[item.badiyah]);

    if (fardhuDone || qobliyahDone || badiyahDone) {
      const badges = [];
      if (fardhuDone) badges.push("Fardhu");
      if (qobliyahDone) badges.push("Qobliyah");
      if (badiyahDone) badges.push("Ba'diyah");

      items.push({
        label: `Shalat ${item.label}`,
        badges
      });
    }
  });

  (data.quran || []).forEach((entry) => {
    items.push({
      label: `${entry.surah} · Ayat ${entry.ayat}`,
      badges: ["Al-Qur'an"]
    });
  });

  if (items.length === 0) {
    container.innerHTML = `<p class="card-subtitle">${emptyText}</p>`;
    return;
  }

  items.forEach((item) => {
    const el = document.createElement("div");
    el.className = "done-item";
    const badgesHtml = item.badges
      .map((b) => `<span class="done-badge">${b}</span>`)
      .join("");
    el.innerHTML = `
      <span class="done-item-label">✓ ${item.label}</span>
      <div class="done-badges">${badgesHtml}</div>
    `;
    container.appendChild(el);
  });
}

export function renderPrayerTimeInputs(container, customTimes) {
  container.innerHTML = "";
  FARDHU_ITEMS.forEach((item) => {
    const row = document.createElement("div");
    row.className = "settings-row";
    row.innerHTML = `
      <label for="time_${item.id}">${item.label}</label>
      <input
        type="text"
        inputmode="numeric"
        pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
        maxlength="5"
        placeholder="HH:MM"
        id="time_${item.id}"
        name="${item.id}"
        value="${formatPrayerTime(item, customTimes)}"
        required
      />
    `;
    container.appendChild(row);
  });
}

export function renderSurahSelect(selectEl) {
  selectEl.innerHTML = "";
  SURAHS.forEach((surah) => {
    const opt = document.createElement("option");
    opt.value = String(surah.number);
    opt.textContent = `${surah.number}. ${surah.name} (${surah.totalAyat} ayat)`;
    selectEl.appendChild(opt);
  });
}
