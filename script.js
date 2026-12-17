const ET_MONTHS = [
  "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ",
  "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ",
  "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ"
];

const ETH_LANGUAGES = [
  { code: "am", name: "አማርኛ (Amharic)" },
  { code: "om", name: "Afaan Oromoo (ኦሮምኛ)" },
  { code: "ti", name: "ትግርኛ (Tigrigna)" },
  { code: "en", name: "English (እንግሊዝኛ)" },
  { code: "so", name: "Soomaali (ሶማሊኛ)" },
  { code: "sid", name: "Sidaamu Afoo (ሲዳማ)" },
  { code: "wal", name: "Wolaytta (ወላይታ)" },
  { code: "aa", name: "Qafaraf (አፋርኛ)" },
  { code: "hdy", name: "Hadiyyisa (ሃዲያ)" },
  { code: "gmo", name: "Gamo (ጋሞ)" }
];

const FIXED_HOLIDAYS = [
  { month: 1, day: 1, title: "እንቁጣጣሽ (Ethiopian New Year)", kind: "christian" },
  { month: 1, day: 17, title: "መስቀል (Meskel)", kind: "christian" },
  { month: 5, day: 11, title: "ጥምቀት (Timkat)", kind: "christian" },
  { month: 6, day: 23, title: "የዓድዋ ድል በዓል (Adwa Victory)", kind: "christian" }
];

// Built-in offline climate data so no internet connection is ever needed
const OFFLINE_CITY_WEATHER = {
  "Gondar": { temp: "21°C", desc: "ጠራር ያለና ለስላሳ አየር • Offline Climate" },
  "Addis Ababa": { temp: "19°C", desc: "ከፊል ደመናማና መካከለኛ • Offline Climate" },
  "Bahir Dar": { temp: "23°C", desc: "ሞቃታማና ጸሐያማ • Offline Climate" },
  "Mekelle": { temp: "20°C", desc: "ደረቅና ንፋሻማ • Offline Climate" },
  "Hawassa": { temp: "24°C", desc: "ምቹ የአየር ሁኔታ • Offline Climate" },
  "Dire Dawa": { temp: "29°C", desc: "ሞቃታማ • Offline Climate" },
  "Jimma": { temp: "22°C", desc: "ለምለምና ደመናማ • Offline Climate" },
  "Arba Minch": { temp: "26°C", desc: "ሞቃታማና ምቹ • Offline Climate" },
  "Jijiga": { temp: "21°C", desc: "ንፋሻማ • Offline Climate" },
  "Assosa": { temp: "27°C", desc: "ሞቃታማ • Offline Climate" }
};

const STORAGE_KEYS = {
  notes: "et_cal_notes_v5",
  notifications: "et_cal_notify_v5",
  settings: "et_cal_settings_v5"
};

const state = {
  viewYear: 2019,
  viewMonth: 4,
  todayEt: null,
  filter: "all",
  geez: false,
  showBahre: true,
  showConverter: true,
  bhKind: "all",
  bhQuery: "",
  selectedDayKey: null,
  demoTimer: null,
  notes: loadJson(STORAGE_KEYS.notes, {}),
  notifications: loadJson(STORAGE_KEYS.notifications, []),
  settings: loadJson(STORAGE_KEYS.settings, {
    brightness: 78, // Soft/dimmed default
    softTint: true,
    theme: "teal",
    lang: "am",
    city: "Gondar"
  })
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
  }
}

function toGeez(num) {
  if (!state.geez) return String(num);
  const ones = ["", "፩", "፪", "፫", "፬", "፭", "፮", "፯", "፰", "፱"];
  const tens = ["", "፲", "፳", "፴", "፵", "፶", "፷", "፸", "፹", "፺"];
  if (num <= 0) return String(num);
  if (num < 10) return ones[num];
  if (num < 100) return tens[Math.floor(num / 10)] + ones[num % 10];
  if (num === 100) return "፻";
  if (num < 10000) {
    const hundreds = Math.floor(num / 100);
    const rem = num % 100;
    const hPrefix = hundreds === 1 ? "" : toGeez(hundreds);
    return hPrefix + "፻" + toGeez(rem);
  }
  return String(num);
}

// --- Ethiopian <-> Gregorian Conversion ---
function jdnFromGregorian(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function gregorianFromJdn(jdn) {
  const f = jdn + 1401 + Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) - 38;
  const e = 4 * f + 3;
  const g = Math.floor((e % 1461) / 4);
  const h = 5 * g + 2;
  const day = Math.floor((h % 153) / 5) + 1;
  const month = ((Math.floor(h / 153) + 2) % 12) + 1;
  const year = Math.floor(e / 1461) - 4716 + Math.floor((14 - month) / 12);
  return { year, month, day };
}

const ET_EPOCH_JDN = 1723856;

function jdnFromEthiopian(etYear, etMonth, etDay) {
  return (
    ET_EPOCH_JDN +
    365 * (etYear - 1) +
    Math.floor(etYear / 4) +
    30 * (etMonth - 1) +
    (etDay - 1)
  );
}

function ethiopianFromJdn(jdn) {
  const r = (jdn - ET_EPOCH_JDN) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year = 4 * Math.floor((jdn - ET_EPOCH_JDN) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;
  return { year, month, day };
}

function etMonthDays(etYear, etMonth) {
  if (etMonth >= 1 && etMonth <= 12) return 30;
  if (etMonth === 13) return (etYear + 1) % 4 === 0 ? 6 : 5;
  return 30;
}

function formatGcDate(gc) {
  return `${gc.year}-${String(gc.month).padStart(2, "0")}-${String(gc.day).padStart(2, "0")}`;
}

function getMovableEvents(etYear) {
  const ameteAlem = 5500 + etYear;
  const evang = ameteAlem % 4;
  const m1Jdn = jdnFromEthiopian(etYear, 1, 1);
  const m1Weekday = (m1Jdn + 1) % 7;
  const tewsak = m1Weekday === 0 ? 7 : 7 - m1Weekday;
  const mebajaHamerOffset = 29 + tewsak;
  const neneweJdn = m1Jdn + 120 + mebajaHamerOffset;

  const offsets = [
    { name: "ጾመ ነነዌ (Fast of Nineveh)", delta: 0, kind: "fast" },
    { name: "ዐቢይ ጾም (Great Lent)", delta: 14, kind: "fast" },
    { name: "ደብረ ዘይት (Debre Zeit)", delta: 41, kind: "feast" },
    { name: "ሆሳዕና (Palm Sunday)", delta: 62, kind: "feast" },
    { name: "ስቅለት (Good Friday)", delta: 67, kind: "fast" },
    { name: "ፋሲካ / ትንሣኤ (Easter)", delta: 69, kind: "feast" },
    { name: "ርክበ ካህናት (Rikbe Kahinat)", delta: 93, kind: "feast" },
    { name: "ዕርገት (Ascension)", delta: 108, kind: "feast" },
    { name: "በዓለ ሃምሳ (Pentecost)", delta: 118, kind: "feast" },
    { name: "ጾመ ሐዋርያት (Apostles' Fast)", delta: 119, kind: "fast" },
    { name: "ጾመ ድኅነት (Wednesday & Friday Fast)", delta: 121, kind: "fast" }
  ];

  const todayJdn = jdnFromGregorian(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    new Date().getDate()
  );

  return offsets.map((item) => {
    const evJdn = neneweJdn + item.delta;
    const et = ethiopianFromJdn(evJdn);
    const gc = gregorianFromJdn(evJdn);
    const diffDays = evJdn - todayJdn;
    const countdown =
      diffDays === 0 ? "ዛሬ (Today)" : diffDays > 0 ? `በ ${diffDays} ቀናት` : `ከ ${Math.abs(diffDays)} ቀናት በፊት`;

    return {
      ...item,
      evang,
      et,
      gc,
      countdown,
      etLabel: `${ET_MONTHS[et.month - 1]} ${toGeez(et.day)}, ${toGeez(et.year)} ዓ.ም`,
      gcLabel: formatGcDate(gc)
    };
  });
}

// Register Service Worker so after download or Xender transfer it works 100% offline
function registerOfflineWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {
        // Safe fallback if opened via file:// protocol
      });
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  registerOfflineWorker();

  const now = new Date();
  const todayJdn = jdnFromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());
  state.todayEt = ethiopianFromJdn(todayJdn);
  state.viewYear = state.todayEt.year;
  state.viewMonth = state.todayEt.month;

  populateSelects();
  applySavedSettings();
  bindEvents();
  updateClock();
  setInterval(updateClock, 1000);
  renderAll();
});

function populateSelects() {
  const monthSelects = [
    document.getElementById("quickMonthSelect"),
    document.getElementById("birthEtMonth"),
    document.getElementById("settingsBirthMonth"),
    document.getElementById("etMonthSelect")
  ];
  monthSelects.forEach((sel) => {
    if (!sel) return;
    sel.innerHTML = "";
    ET_MONTHS.forEach((name, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx + 1);
      opt.textContent = `${idx + 1}. ${name}`;
      sel.appendChild(opt);
    });
  });

  const langSelects = [
    document.getElementById("ethLanguageSelect"),
    document.getElementById("settingsLangSelect")
  ];
  langSelects.forEach((sel) => {
    if (!sel) return;
    sel.innerHTML = "";
    ETH_LANGUAGES.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.code;
      opt.textContent = l.name;
      sel.appendChild(opt);
    });
  });

  const langNote = document.getElementById("ethLanguagesListText");
  if (langNote) {
    langNote.textContent = ETH_LANGUAGES.map((l) => l.name.split(" ")[0]).join(" • ");
  }

  const gcInput = document.getElementById("gcDateInput");
  if (gcInput) {
    const today = new Date();
    gcInput.value = formatGcDate({
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      day: today.getDate()
    });
  }
}

function setBrightnessValue(val) {
  const clamped = Math.max(35, Math.min(125, Number(val) || 78));
  state.settings.brightness = clamped;
  saveJson(STORAGE_KEYS.settings, state.settings);

  const mainRange = document.getElementById("brightnessRange");
  const mainLabel = document.getElementById("brightnessLabel");
  const setRange = document.getElementById("settingsBrightnessRange");
  const setLabel = document.getElementById("settingsBrightnessLabel");

  if (mainRange) mainRange.value = String(clamped);
  if (mainLabel) mainLabel.textContent = `${clamped}%`;
  if (setRange) setRange.value = String(clamped);
  if (setLabel) setLabel.textContent = `${clamped}%`;

  const appEl = document.getElementById("mainApp");
  if (appEl) appEl.style.filter = `brightness(${clamped}%)`;
}

function setLanguageValue(code) {
  state.settings.lang = code;
  saveJson(STORAGE_KEYS.settings, state.settings);

  const mainSel = document.getElementById("ethLanguageSelect");
  const setSel = document.getElementById("settingsLangSelect");
  if (mainSel) mainSel.value = code;
  if (setSel) setSel.value = code;

  const found = ETH_LANGUAGES.find((l) => l.code === code) || ETH_LANGUAGES[0];
  const badge = document.getElementById("activeLangBadge");
  if (badge) badge.textContent = found.name.split(" ")[0];
}

function showOfflineWeather(city) {
  state.settings.city = city;
  saveJson(STORAGE_KEYS.settings, state.settings);

  const mainCitySel = document.getElementById("weatherCitySelect");
  const setCitySel = document.getElementById("settingsWeatherCitySelect");
  if (mainCitySel) mainCitySel.value = city;
  if (setCitySel) setCitySel.value = city;

  const info = OFFLINE_CITY_WEATHER[city] || { temp: "22°C", desc: "Offline Climate" };
  const tempEl = document.getElementById("weatherTemp");
  const descEl = document.getElementById("weatherDesc");
  const setSummary = document.getElementById("settingsWeatherSummary");

  if (tempEl) tempEl.textContent = info.temp;
  if (descEl) descEl.textContent = `${city} • ${info.desc}`;
  if (setSummary) setSummary.textContent = `${city}: ${info.temp} — ${info.desc}`;
}

function applySavedSettings() {
  const { brightness, softTint, theme, lang, city } = state.settings;
  setBrightnessValue(brightness);

  const tintActive = softTint !== false;
  document.body.dataset.softTint = String(tintActive);
  const tintBtn = document.getElementById("softTintToggleBtn");
  if (tintBtn) {
    tintBtn.textContent = tintActive ? "On" : "Off";
    tintBtn.classList.toggle("active", tintActive);
  }

  document.body.dataset.theme = theme || "teal";
  document.querySelectorAll(".swatch-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.theme === (theme || "teal"));
  });

  setLanguageValue(lang || "am");
  showOfflineWeather(city || "Gondar");
}

function updateClock() {
  const now = new Date();
  const clockEl = document.getElementById("liveClockDisplay");
  const ethEl = document.getElementById("ethHourDisplay");
  const setClockEl = document.getElementById("settingsLiveClockText");

  const pad = (n) => String(n).padStart(2, "0");
  const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  if (clockEl) clockEl.textContent = timeStr;

  const totalMins = now.getHours() * 60 + now.getMinutes();
  const ethTotalMins = (totalMins + 6 * 60) % (24 * 60);
  const ethHour12 = (Math.floor(ethTotalMins / 60) % 12) || 12;
  const ethMin = pad(ethTotalMins % 60);
  const period = now.getHours() >= 6 && now.getHours() < 18 ? "የቀን ሰዓት" : "የሌሊት ሰዓት";
  const ethStr = `የኢትዮጵያ ሰዓት፡ ${ethHour12}:${ethMin} (${period})`;

  if (ethEl) ethEl.textContent = ethStr;
  if (setClockEl) setClockEl.textContent = `መደበኛ ሰዓት፡ ${timeStr} • ${ethStr}`;
}

function computeAgeText(bYear, bMonth, bDay) {
  if (!bYear || !bMonth || !bDay || bDay < 1 || bDay > etMonthDays(bYear, bMonth)) {
    return {
      main: "እባክዎ ትክክለኛ የትውልድ ቀን ያስገቡ።",
      sub: ""
    };
  }
  const birthJdn = jdnFromEthiopian(bYear, bMonth, bDay);
  const now = new Date();
  const todayJdn = jdnFromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());
  if (birthJdn > todayJdn) {
    return {
      main: "የትውልድ ቀን ከዛሬ በኋላ ሊሆን አይችልም።",
      sub: ""
    };
  }

  let years = state.todayEt.year - bYear;
  let months = state.todayEt.month - bMonth;
  let days = state.todayEt.day - bDay;
  if (days < 0) {
    months -= 1;
    days += 30;
  }
  if (months < 0) {
    years -= 1;
    months += 13;
  }

  const totalDays = todayJdn - birthJdn;
  const birthGc = gregorianFromJdn(birthJdn);
  return {
    main: `ዕድሜዎ፡ ${years} ዓመት፣ ${months} ወር፣ ${days} ቀን`,
    sub: `ጠቅላላ ቀናት፡ ${totalDays.toLocaleString()} • Gregorian Birth: ${formatGcDate(birthGc)}`
  };
}

function downloadEthioPng() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#0f766e");
  grad.addColorStop(1, "#1d4ed8");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(24, 24, 464, 464, 96);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.roundRect(96, 128, 320, 264, 42);
  ctx.fill();

  ctx.fillStyle = "#0f766e";
  ctx.font = "bold 120px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("፲፫", 256, 272);

  const link = document.createElement("a");
  link.download = "ethio.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function renderAll() {
  renderCalendar();
  renderBahreTable();
  renderNotifications();
  updateNotesCount();
}

function renderCalendar() {
  const { viewYear, viewMonth } = state;
  const monthName = ET_MONTHS[viewMonth - 1] || "";

  document.getElementById("monthTitle").textContent = `${monthName} ${toGeez(viewYear)} ዓ.ም`;

  const daysInMonth = etMonthDays(viewYear, viewMonth);
  const firstJdn = jdnFromEthiopian(viewYear, viewMonth, 1);
  const lastJdn = jdnFromEthiopian(viewYear, viewMonth, daysInMonth);
  const firstGc = gregorianFromJdn(firstJdn);
  const lastGc = gregorianFromJdn(lastJdn);

  document.getElementById("gregorianRange").textContent =
    `Gregorian: ${formatGcDate(firstGc)} — ${formatGcDate(lastGc)}`;

  const quickMonth = document.getElementById("quickMonthSelect");
  const quickYear = document.getElementById("quickYearInput");
  if (quickMonth) quickMonth.value = String(viewMonth);
  if (quickYear) quickYear.value = String(viewYear);

  const movableEvents = getMovableEvents(viewYear);
  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  const startWeekday = (firstJdn + 1) % 7;
  for (let i = 0; i < startWeekday; i++) {
    const empty = document.createElement("div");
    empty.className = "day-cell empty-cell";
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const jdn = jdnFromEthiopian(viewYear, viewMonth, d);
    const gc = gregorianFromJdn(jdn);
    const dayKey = `${viewYear}-${viewMonth}-${d}`;
    const note = state.notes[dayKey] || "";

    const matchedHolidays = [];
    FIXED_HOLIDAYS.forEach((h) => {
      if (h.month === viewMonth && h.day === d) matchedHolidays.push(h);
    });
    movableEvents.forEach((ev) => {
      if (ev.et.year === viewYear && ev.et.month === viewMonth && ev.et.day === d) {
        matchedHolidays.push({ title: ev.name, kind: ev.kind });
      }
    });

    const visibleHolidays = matchedHolidays.filter(
      (h) => state.filter === "all" || h.kind === state.filter
    );

    const cell = document.createElement("div");
    cell.className = "day-cell";
    if (
      state.todayEt &&
      state.todayEt.year === viewYear &&
      state.todayEt.month === viewMonth &&
      state.todayEt.day === d
    ) {
      cell.classList.add("is-today");
    }

    const top = document.createElement("div");
    top.className = "day-top";
    top.innerHTML = `<span class="day-et">${toGeez(d)}</span><span class="day-gc">${gc.day}/${gc.month}</span>`;

    const dots = document.createElement("div");
    dots.className = "day-dots";
    visibleHolidays.forEach((h) => {
      const dot = document.createElement("span");
      dot.className = `dot ${h.kind === "muslim" ? "muslim-dot" : "christian-dot"}`;
      dots.appendChild(dot);
    });
    if (note) {
      const nDot = document.createElement("span");
      nDot.className = "dot note-dot";
      dots.appendChild(nDot);
    }

    const label = document.createElement("div");
    label.className = "day-label";
    label.textContent = visibleHolidays[0]?.title || note || "";

    cell.append(top, dots, label);
    cell.addEventListener("click", () => openDayModal(d, gc, matchedHolidays, dayKey));
    grid.appendChild(cell);
  }
}

function openDayModal(etDay, gc, holidays, dayKey) {
  state.selectedDayKey = dayKey;
  document.getElementById("modalDateTitle").textContent =
    `${ET_MONTHS[state.viewMonth - 1]} ${toGeez(etDay)}, ${toGeez(state.viewYear)} ዓ.ም`;
  document.getElementById("modalSubInfo").textContent = `Gregorian Date: ${formatGcDate(gc)}`;

  const holBox = document.getElementById("modalHolidays");
  holBox.innerHTML = "";
  if (holidays.length === 0) {
    holBox.innerHTML = `<span class="subtitle">በዚህ ቀን የተመዘገበ በዓል ወይም ጾም የለም።</span>`;
  } else {
    holidays.forEach((h) => {
      const div = document.createElement("div");
      div.className = "holiday-tag";
      div.textContent = h.title;
      holBox.appendChild(div);
    });
  }

  document.getElementById("dayNoteInput").value = state.notes[dayKey] || "";
  document.getElementById("dayModal").classList.remove("is-hidden");
}

function renderBahreTable() {
  const badge = document.getElementById("bahreYearBadge");
  const wrap = document.getElementById("bahreMovableTableWrap");
  if (badge) badge.textContent = `${toGeez(state.viewYear)} ዓ.ም`;
  if (!wrap) return;

  const events = getMovableEvents(state.viewYear).filter((ev) => {
    const matchesKind = state.bhKind === "all" || ev.kind === state.bhKind;
    const matchesQuery =
      !state.bhQuery ||
      ev.name.toLowerCase().includes(state.bhQuery.toLowerCase()) ||
      ev.etLabel.toLowerCase().includes(state.bhQuery.toLowerCase());
    return matchesKind && matchesQuery;
  });

  if (events.length === 0) {
    wrap.innerHTML = `<p class="subtitle">ምንም ተዛማጅ በዓል ወይም ጾም አልተገኘም።</p>`;
    return;
  }

  const rows = events
    .map(
      (ev) => `
      <tr>
        <td><strong>${ev.name}</strong></td>
        <td>${ev.etLabel}</td>
        <td>${ev.gcLabel}</td>
        <td>${ev.countdown}</td>
      </tr>`
    )
    .join("");

  wrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>በዓል / ጾም</th>
          <th>የኢትዮጵያ ቀን</th>
          <th>ግሪጎሪያን</th>
          <th>ቆጠራ</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderNotifications() {
  const list = document.getElementById("notificationsList");
  const status = document.getElementById("notifyPermissionStatus");
  if (status && "Notification" in window) {
    status.textContent = `ሁኔታ፡ ${Notification.permission} • Offline Storage Active`;
  }

  if (!list) return;
  list.innerHTML = "";
  state.notifications.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = "notify-item";
    li.innerHTML = `
      <span><strong>${item.title}</strong> — <small>${item.date || "No date"}</small></span>
      <button type="button" class="danger-btn tiny-btn" data-del-idx="${idx}">ሰርዝ</button>
    `;
    li.querySelector("[data-del-idx]").addEventListener("click", () => {
      state.notifications.splice(idx, 1);
      saveJson(STORAGE_KEYS.notifications, state.notifications);
      renderNotifications();
    });
    list.appendChild(li);
  });
}

function updateNotesCount() {
  const count = Object.values(state.notes).filter((v) => v && v.trim()).length;
  const label = document.getElementById("notesCountLabel");
  if (label) label.textContent = `የተቀመጡ ማስታወሻዎች: ${count}`;
}

function startLiveDemoTour() {
  document.getElementById("demoSplash").classList.add("is-hidden");
  document.getElementById("mainApp").classList.remove("is-hidden");
  document.getElementById("demoStatusBadge").classList.remove("is-hidden");
  document.getElementById("demoRunStatus").textContent = "Demo Tour Running...";

  const steps = [
    () => {
      state.viewYear = state.todayEt.year;
      state.viewMonth = state.todayEt.month;
      renderCalendar();
    },
    () => {
      state.geez = true;
      const btn = document.getElementById("geezToggleBtn");
      btn.textContent = "On";
      btn.classList.add("active");
      renderCalendar();
      renderBahreTable();
    },
    () => {
      state.geez = false;
      const btn = document.getElementById("geezToggleBtn");
      btn.textContent = "Off";
      btn.classList.remove("active");
      renderCalendar();
      renderBahreTable();
      document.getElementById("demoRunStatus").textContent = "Demo Tour Completed!";
    }
  ];

  clearInterval(state.demoTimer);
  let i = 0;
  steps[0]();
  state.demoTimer = setInterval(() => {
    i += 1;
    if (i < steps.length) {
      steps[i]();
    } else {
      clearInterval(state.demoTimer);
    }
  }, 1500);
}

function bindEvents() {
  document.getElementById("splashRunDemoBtn")?.addEventListener("click", startLiveDemoTour);
  document.getElementById("runDemoTourBtn")?.addEventListener("click", () => {
    document.getElementById("settingsModal").classList.add("is-hidden");
    startLiveDemoTour();
  });
  document.getElementById("reopenDemoBtn")?.addEventListener("click", () => {
    document.getElementById("demoSplash").classList.remove("is-hidden");
  });
  document.getElementById("showSplashFromSettingsBtn")?.addEventListener("click", () => {
    document.getElementById("settingsModal").classList.add("is-hidden");
    document.getElementById("demoSplash").classList.remove("is-hidden");
  });

  const scrollToCal = () => {
    document.getElementById("calendarSection")?.scrollIntoView({ behavior: "smooth" });
  };
  document.getElementById("goToCalendarBtn")?.addEventListener("click", scrollToCal);
  document.getElementById("bahreToCalendarBtn")?.addEventListener("click", scrollToCal);

  document.getElementById("prevMonthBtn")?.addEventListener("click", () => {
    if (state.viewMonth > 1) {
      state.viewMonth -= 1;
    } else {
      state.viewMonth = 13;
      state.viewYear = Math.max(1, state.viewYear - 1);
    }
    renderCalendar();
    renderBahreTable();
  });

  document.getElementById("nextMonthBtn")?.addEventListener("click", () => {
    if (state.viewMonth < 13) {
      state.viewMonth += 1;
    } else {
      state.viewMonth = 1;
      state.viewYear += 1;
    }
    renderCalendar();
    renderBahreTable();
  });

  const goToday = () => {
    state.viewYear = state.todayEt.year;
    state.viewMonth = state.todayEt.month;
    renderCalendar();
    renderBahreTable();
    scrollToCal();
  };
  document.getElementById("todayBtn")?.addEventListener("click", goToday);
  document.getElementById("focusCalendarBtn")?.addEventListener("click", goToday);

  document.getElementById("quickMonthSelect")?.addEventListener("change", (e) => {
    state.viewMonth = Number(e.target.value);
    renderCalendar();
    renderBahreTable();
  });

  document.getElementById("quickYearInput")?.addEventListener("change", (e) => {
    const yr = Number(e.target.value);
    if (yr >= 1 && yr <= 9999) {
      state.viewYear = yr;
      renderCalendar();
      renderBahreTable();
    }
  });

  // Brightness controls (main & settings)
  document.getElementById("brightnessRange")?.addEventListener("input", (e) => {
    setBrightnessValue(e.target.value);
  });
  document.getElementById("settingsBrightnessRange")?.addEventListener("input", (e) => {
    setBrightnessValue(e.target.value);
  });

  const applySoftDim = () => setBrightnessValue(70);
  const applyBright = () => setBrightnessValue(115);
  const resetBright = () => setBrightnessValue(78);

  document.getElementById("softDimPresetBtn")?.addEventListener("click", applySoftDim);
  document.getElementById("settingsSoftDimBtn")?.addEventListener("click", applySoftDim);
  document.getElementById("brightPresetBtn")?.addEventListener("click", applyBright);
  document.getElementById("settingsBrightBtn")?.addEventListener("click", applyBright);
  document.getElementById("resetBrightnessBtn")?.addEventListener("click", resetBright);
  document.getElementById("settingsResetBrightBtn")?.addEventListener("click", resetBright);

  const tintBtn = document.getElementById("softTintToggleBtn");
  tintBtn?.addEventListener("click", () => {
    const nextState = document.body.dataset.softTint !== "true";
    document.body.dataset.softTint = String(nextState);
    state.settings.softTint = nextState;
    saveJson(STORAGE_KEYS.settings, state.settings);
    tintBtn.textContent = nextState ? "On" : "Off";
    tintBtn.classList.toggle("active", nextState);
  });

  document.querySelectorAll(".swatch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.theme;
      document.body.dataset.theme = theme;
      document.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.settings.theme = theme;
      saveJson(STORAGE_KEYS.settings, state.settings);
    });
  });

  document.getElementById("ethLanguageSelect")?.addEventListener("change", (e) => {
    setLanguageValue(e.target.value);
  });
  document.getElementById("settingsLangSelect")?.addEventListener("change", (e) => {
    setLanguageValue(e.target.value);
  });

  document.getElementById("weatherCitySelect")?.addEventListener("change", (e) => {
    showOfflineWeather(e.target.value);
  });
  document.getElementById("settingsWeatherCitySelect")?.addEventListener("change", (e) => {
    showOfflineWeather(e.target.value);
  });
  document.getElementById("refreshWeatherBtn")?.addEventListener("click", () => {
    showOfflineWeather(state.settings.city || "Gondar");
  });
  document.getElementById("settingsRefreshWeatherBtn")?.addEventListener("click", () => {
    showOfflineWeather(state.settings.city || "Gondar");
  });

  // Age Calculator (Main & Settings)
  document.getElementById("calculateAgeBtn")?.addEventListener("click", () => {
    const bYear = Number(document.getElementById("birthEtYear").value);
    const bMonth = Number(document.getElementById("birthEtMonth").value);
    const bDay = Number(document.getElementById("birthEtDay").value);
    const res = computeAgeText(bYear, bMonth, bDay);
    document.getElementById("ageMainText").textContent = res.main;
    document.getElementById("ageSubText").textContent = res.sub;
  });

  document.getElementById("settingsCalcAgeBtn")?.addEventListener("click", () => {
    const bYear = Number(document.getElementById("settingsBirthYear").value);
    const bMonth = Number(document.getElementById("settingsBirthMonth").value);
    const bDay = Number(document.getElementById("settingsBirthDay").value);
    const res = computeAgeText(bYear, bMonth, bDay);
    document.getElementById("settingsAgeOutput").textContent = `${res.main} ${res.sub}`.trim();
  });

  // Notifications
  document.getElementById("requestBrowserNotifyBtn")?.addEventListener("click", async () => {
    if ("Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        // Offline / unsupported fallback
      }
    }
    renderNotifications();
  });

  document.getElementById("addNotifyBtn")?.addEventListener("click", () => {
    const titleInput = document.getElementById("notifyTitleInput");
    const dateInput = document.getElementById("notifyDateInput");
    const title = titleInput.value.trim();
    if (!title) return;

    state.notifications.unshift({ title, date: dateInput.value });
    saveJson(STORAGE_KEYS.notifications, state.notifications);
    titleInput.value = "";
    renderNotifications();

    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(title, { body: dateInput.value || "Ethiopian Calendar Reminder" });
      } catch {
        // Local list already saved
      }
    }
  });

  // Date Converter
  document.getElementById("convertToEtBtn")?.addEventListener("click", () => {
    const val = document.getElementById("gcDateInput").value;
    const out = document.getElementById("etResult");
    if (!val) return;
    const [y, m, d] = val.split("-").map(Number);
    const et = ethiopianFromJdn(jdnFromGregorian(y, m, d));
    out.textContent = `${ET_MONTHS[et.month - 1]} ${et.day}, ${et.year} ዓ.ም`;
  });

  document.getElementById("convertToGcBtn")?.addEventListener("click", () => {
    const y = Number(document.getElementById("etYearInput").value);
    const m = Number(document.getElementById("etMonthSelect").value);
    const d = Number(document.getElementById("etDayInput").value);
    const out = document.getElementById("gcResult");
    if (!y || !m || !d || d < 1 || d > etMonthDays(y, m)) {
      out.textContent = "ትክክለኛ ኢትዮጵያዊ ቀን ያስገቡ።";
      return;
    }
    const gc = gregorianFromJdn(jdnFromEthiopian(y, m, d));
    out.textContent = formatGcDate(gc);
  });

  // Bahre Hasab Filter & Search
  document.getElementById("bahreSearchInput")?.addEventListener("input", (e) => {
    state.bhQuery = e.target.value;
    renderBahreTable();
  });

  document.querySelectorAll(".bh-kind-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bhKind = btn.dataset.bhKind;
      document.querySelectorAll(".bh-kind-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderBahreTable();
    });
  });

  // Settings Modal
  const settingsModal = document.getElementById("settingsModal");
  document.getElementById("openSettingsBtn")?.addEventListener("click", () => {
    updateNotesCount();
    updateClock();
    showOfflineWeather(state.settings.city || "Gondar");
    settingsModal.classList.remove("is-hidden");
  });
  document.getElementById("closeSettingsBtn")?.addEventListener("click", () => {
    settingsModal.classList.add("is-hidden");
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderCalendar();
    });
  });

  const geezBtn = document.getElementById("geezToggleBtn");
  geezBtn?.addEventListener("click", () => {
    state.geez = !state.geez;
    geezBtn.textContent = state.geez ? "On" : "Off";
    geezBtn.classList.toggle("active", state.geez);
    renderCalendar();
    renderBahreTable();
  });

  const bahreBtn = document.getElementById("bahreToggleBtn");
  bahreBtn?.addEventListener("click", () => {
    state.showBahre = !state.showBahre;
    bahreBtn.textContent = state.showBahre ? "Shown" : "Hidden";
    bahreBtn.classList.toggle("active", state.showBahre);
    document.getElementById("bahreSection")?.classList.toggle("is-hidden", !state.showBahre);
  });

  const convBtn = document.getElementById("converterToggleBtn");
  convBtn?.addEventListener("click", () => {
    state.showConverter = !state.showConverter;
    convBtn.textContent = state.showConverter ? "Shown" : "Hidden";
    convBtn.classList.toggle("active", state.showConverter);
    document.getElementById("converterSection")?.classList.toggle("is-hidden", !state.showConverter);
  });

  document.getElementById("downloadEthioPngBtn")?.addEventListener("click", downloadEthioPng);

  document.getElementById("clearAllNotesBtn")?.addEventListener("click", () => {
    state.notes = {};
    saveJson(STORAGE_KEYS.notes, state.notes);
    updateNotesCount();
    renderCalendar();
  });

  // Day Modal
  const dayModal = document.getElementById("dayModal");
  document.getElementById("closeModalBtn")?.addEventListener("click", () => {
    dayModal.classList.add("is-hidden");
  });

  document.getElementById("saveNoteBtn")?.addEventListener("click", () => {
    if (!state.selectedDayKey) return;
    const text = document.getElementById("dayNoteInput").value.trim();
    if (text) {
      state.notes[state.selectedDayKey] = text;
    } else {
      delete state.notes[state.selectedDayKey];
    }
    saveJson(STORAGE_KEYS.notes, state.notes);
    updateNotesCount();
    renderCalendar();
    dayModal.classList.add("is-hidden");
  });

  document.getElementById("clearNoteBtn")?.addEventListener("click", () => {
    if (!state.selectedDayKey) return;
    delete state.notes[state.selectedDayKey];
    document.getElementById("dayNoteInput").value = "";
    saveJson(STORAGE_KEYS.notes, state.notes);
    updateNotesCount();
    renderCalendar();
  });
}