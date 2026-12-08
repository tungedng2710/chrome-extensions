import { element } from "./ui.js";

const clock = element("time");
const clockDigits = element("time-digits");
const clockPeriod = element("time-period");
const clockDate = element("date");
const monthHeading = element("calendar-month");
const dayRows = element("calendar-days");
const dateFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" });
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });
const weekdayFormat = new Intl.DateTimeFormat("en", { weekday: "short" });
const longWeekdayFormat = new Intl.DateTimeFormat("en", { weekday: "long" });
const locale = new Intl.Locale(navigator.language);
const firstWeekday = (locale.getWeekInfo?.()?.firstDay ?? locale.weekInfo?.firstDay ?? 7) % 7;

let timeFormat;
let timer;
let todayKey = "";
let monthShown = new Date();
let followToday = true;

function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function renderCalendar(now = new Date()) {
  const year = monthShown.getFullYear();
  const month = monthShown.getMonth();
  const first = new Date(year, month, 1);
  const daysBefore = (first.getDay() - firstWeekday + 7) % 7;
  const current = dateKey(now);
  const rows = document.createDocumentFragment();

  for (let week = 0; week < 6; week++) {
    const row = document.createElement("tr");
    for (let column = 0; column < 7; column++) {
      const date = new Date(year, month, 1 - daysBefore + week * 7 + column);
      const key = dateKey(date);
      const cell = row.insertCell();
      const day = document.createElement("time");
      day.className = "calendar-day";
      day.dateTime = key;
      day.textContent = date.getDate();
      day.classList.toggle("is-outside", date.getMonth() !== month);
      if (key === current) day.setAttribute("aria-current", "date");
      cell.append(day);
    }
    rows.append(row);
  }

  const title = monthFormat.format(first);
  if (monthHeading.textContent !== title) monthHeading.textContent = title;
  dayRows.replaceChildren(rows);
}

function renderWeekdays() {
  const row = element("calendar-weekdays");
  for (let column = 0; column < 7; column++) {
    const date = new Date(2024, 0, 7 + (firstWeekday + column) % 7);
    const cell = document.createElement("th");
    const label = document.createElement("abbr");
    cell.scope = "col";
    label.title = longWeekdayFormat.format(date);
    label.textContent = weekdayFormat.format(date);
    cell.append(label);
    row.append(cell);
  }
}

function tick() {
  clearTimeout(timer);
  const now = new Date();
  const parts = timeFormat.formatToParts(now);
  const hour = parts.find(({ type }) => type === "hour").value;
  const minute = parts.find(({ type }) => type === "minute").value;
  const period = parts.find(({ type }) => type === "dayPeriod")?.value ?? "";
  clockDigits.textContent = `${hour}:${minute}`;
  clockPeriod.textContent = period;
  clockPeriod.hidden = !period;
  clock.dateTime = `${String(now.getHours()).padStart(2, "0")}:${minute}`;

  const key = dateKey(now);
  if (key !== todayKey) {
    todayKey = key;
    clockDate.dateTime = key;
    clockDate.textContent = dateFormat.format(now);
    if (followToday) monthShown = now;
    renderCalendar(now);
  }

  timer = setTimeout(tick, 60_000 - Date.now() % 60_000 + 25);
}

export function setClockFormat(format) {
  const options = { hour: "2-digit", minute: "2-digit", numberingSystem: "latn" };
  if (format === "12") options.hourCycle = "h12";
  if (format === "24") options.hourCycle = "h23";
  timeFormat = new Intl.DateTimeFormat(navigator.language, options);
  tick();
}

function shiftMonth(amount) {
  followToday = false;
  monthShown = new Date(monthShown.getFullYear(), monthShown.getMonth() + amount, 1);
  renderCalendar();
}

export function initializeClock() {
  renderWeekdays();
  setClockFormat("system");
  element("previous-month").addEventListener("click", () => shiftMonth(-1));
  element("next-month").addEventListener("click", () => shiftMonth(1));
  element("today").addEventListener("click", () => {
    followToday = true;
    monthShown = new Date();
    renderCalendar(monthShown);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
  window.addEventListener("focus", tick);
}
