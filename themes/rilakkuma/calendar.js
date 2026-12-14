import { lastLunarDay, lunarMonths } from "./assets/vietnamese-lunar-months.js";
import { observePreference, updatePreference } from "./storage.js";
import { element, showStorageError } from "./ui.js";

const millisecondsPerDay = 86_400_000;
const vietnamOffset = 7 * 3_600_000;
const firstLunarDay = lunarMonths[0][0];
const calendar = element("calendar");
const monthHeading = element("calendar-month");
const calendarKind = element("calendar-kind");
const dayRows = element("calendar-days");
const previousMonth = element("previous-month");
const nextMonth = element("next-month");
const todayButton = element("today");
const gregorianButton = element("calendar-gregorian");
const lunarButton = element("calendar-lunar");
const locale = new Intl.Locale(navigator.language);
const firstWeekday = (locale.getWeekInfo?.()?.firstDay ?? locale.weekInfo?.firstDay ?? 7) % 7;
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const weekdayFormat = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" });
const longWeekdayFormat = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" });

let mode = "gregorian";
let today;
let monthAnchor;
let followToday = true;

function civilDay(year, month, date) {
  const utc = new Date(0);
  utc.setUTCFullYear(year, month, date);
  return utc.getTime() / millisecondsPerDay;
}

function utcDate(day) {
  return new Date(day * millisecondsPerDay);
}

function currentDay(now) {
  // Vietnamese lunar dates change at midnight UTC+7, independently of the clock's time zone.
  if (mode === "lunar") return Math.floor((now.getTime() + vietnamOffset) / millisecondsPerDay);
  return civilDay(now.getFullYear(), now.getMonth(), now.getDate());
}

function clampToCalendar(day) {
  return mode === "lunar" ? Math.min(lastLunarDay, Math.max(firstLunarDay, day)) : day;
}

function lunarMonthFor(day) {
  if (day < firstLunarDay || day > lastLunarDay) return;
  let low = 0;
  let high = lunarMonths.length;
  while (low + 1 < high) {
    const mid = Math.floor((low + high) / 2);
    if (lunarMonths[mid][0] <= day) low = mid;
    else high = mid;
  }
  const [start, year, number, leap] = lunarMonths[low];
  return { start, end: lunarMonths[low + 1]?.[0] ?? lastLunarDay + 1, year, number, leap };
}

function lunarMonthName(month) {
  return `tháng ${month.number}${month.leap ? " nhuận" : ""}`;
}

function displayedMonth() {
  if (mode === "lunar") {
    const month = lunarMonthFor(monthAnchor);
    const name = lunarMonthName(month);
    return { ...month, title: `${name[0].toUpperCase()}${name.slice(1)} · ${month.year}` };
  }

  const date = utcDate(monthAnchor);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const start = civilDay(year, month, 1);
  return { start, end: civilDay(year, month + 1, 1), title: monthFormat.format(utcDate(start)) };
}

function renderDay(cell, day, month) {
  const date = utcDate(day);
  const isLunar = mode === "lunar";
  const lunarMonth = isLunar ? lunarMonthFor(day) : undefined;
  if (isLunar && !lunarMonth) return;

  const time = document.createElement("time");
  time.className = "calendar-day";
  time.dateTime = date.toISOString().split("T")[0];
  time.classList.toggle("is-outside", day < month.start || day >= month.end);
  if (day === today) time.setAttribute("aria-current", "date");

  if (lunarMonth) {
    const lunarDay = day - lunarMonth.start + 1;
    const lunarLabel = document.createElement("span");
    lunarLabel.setAttribute("aria-hidden", "true");
    lunarLabel.textContent = lunarDay;
    const solarLabel = document.createElement("span");
    solarLabel.className = "calendar-solar-day";
    solarLabel.setAttribute("aria-hidden", "true");
    solarLabel.textContent = `${date.getUTCDate()}/${date.getUTCMonth() + 1}`;
    const description = `Âm lịch: ${lunarDay} ${lunarMonthName(lunarMonth)} ${lunarMonth.year}. Gregorian: ${dateFormat.format(date)}.`;
    time.setAttribute("aria-label", description);
    time.title = description;
    time.append(lunarLabel, solarLabel);
  } else {
    time.textContent = date.getUTCDate();
  }
  cell.append(time);
}

function renderCalendar() {
  const month = displayedMonth();
  const daysBefore = (utcDate(month.start).getUTCDay() - firstWeekday + 7) % 7;
  const rows = document.createDocumentFragment();
  for (let week = 0; week < 6; week++) {
    const row = document.createElement("tr");
    for (let column = 0; column < 7; column++) {
      renderDay(row.insertCell(), month.start - daysBefore + week * 7 + column, month);
    }
    rows.append(row);
  }

  if (monthHeading.textContent !== month.title) monthHeading.textContent = month.title;
  dayRows.replaceChildren(rows);
  const isLunar = mode === "lunar";
  previousMonth.disabled = isLunar && month.start === firstLunarDay;
  nextMonth.disabled = isLunar && month.end > lastLunarDay;
  todayButton.disabled = isLunar && (today < firstLunarDay || today > lastLunarDay);
}

function renderWeekdays() {
  const row = element("calendar-weekdays");
  for (let column = 0; column < 7; column++) {
    const date = utcDate(civilDay(2024, 0, 7 + (firstWeekday + column) % 7));
    const cell = document.createElement("th");
    const label = document.createElement("abbr");
    cell.scope = "col";
    label.title = longWeekdayFormat.format(date);
    label.textContent = weekdayFormat.format(date);
    cell.append(label);
    row.append(cell);
  }
}

export function updateCalendarToday(now = new Date()) {
  const day = currentDay(now);
  if (day === today) return;
  today = day;
  if (followToday) monthAnchor = clampToCalendar(day);
  renderCalendar();
}

function setCalendarMode(value) {
  const nextMode = value === "lunar" ? "lunar" : "gregorian";
  if (nextMode === mode) return;
  mode = nextMode;
  const isLunar = mode === "lunar";
  calendar.dataset.calendarMode = mode;
  calendarKind.textContent = isLunar ? "Vietnamese lunar" : "Calendar";
  monthHeading.lang = isLunar ? "vi" : "en";
  gregorianButton.setAttribute("aria-pressed", String(!isLunar));
  lunarButton.setAttribute("aria-pressed", String(isLunar));
  today = currentDay(new Date());
  monthAnchor = clampToCalendar(followToday ? today : monthAnchor);
  renderCalendar();
}

function shiftMonth(amount) {
  followToday = false;
  const month = displayedMonth();
  monthAnchor = amount < 0 ? month.start - 1 : month.end;
  renderCalendar();
}

export function initializeCalendar() {
  renderWeekdays();
  updateCalendarToday();
  const ready = observePreference("calendarMode", setCalendarMode, showStorageError);

  previousMonth.addEventListener("click", () => shiftMonth(-1));
  nextMonth.addEventListener("click", () => shiftMonth(1));
  todayButton.addEventListener("click", () => {
    followToday = true;
    today = currentDay(new Date());
    monthAnchor = clampToCalendar(today);
    renderCalendar();
  });
  gregorianButton.addEventListener("click", () => {
    updatePreference("calendarMode", () => "gregorian").catch(showStorageError);
  });
  lunarButton.addEventListener("click", () => {
    updatePreference("calendarMode", () => "lunar").catch(showStorageError);
  });
  return ready;
}
