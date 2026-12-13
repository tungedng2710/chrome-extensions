import { updateCalendarToday } from "./calendar.js";
import { element } from "./ui.js";

const clock = element("clock");
const clockTime = element("time");
const clockDial = element("clock-dial");
const clockDigits = element("time-digits");
const clockPeriod = element("time-period");
const clockDate = element("date");
const dateFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" });

let timeFormat;
let timer;
let todayKey = "";

function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function tick() {
  clearTimeout(timer);
  const now = new Date();
  const parts = timeFormat.formatToParts(now);
  const hour = parts.find(({ type }) => type === "hour").value;
  const minute = parts.find(({ type }) => type === "minute").value;
  const period = parts.find(({ type }) => type === "dayPeriod")?.value ?? "";
  const hours = now.getHours();
  const minutes = now.getMinutes();
  clockDigits.textContent = `${hour}:${minute}`;
  clockPeriod.textContent = period;
  clockPeriod.hidden = !period;
  clockTime.dateTime = `${String(hours).padStart(2, "0")}:${minute}`;
  clockDial.style.setProperty("--hour-angle", `${(hours % 12) * 30 + minutes / 2}deg`);
  clockDial.style.setProperty("--minute-angle", `${minutes * 6}deg`);

  const key = dateKey(now);
  if (key !== todayKey) {
    todayKey = key;
    clockDate.dateTime = key;
    clockDate.textContent = dateFormat.format(now);
  }

  updateCalendarToday(now);
  timer = setTimeout(tick, 60_000 - Date.now() % 60_000 + 25);
}

export function setClockStyle(style) {
  clock.dataset.clockStyle = style;
  clock.classList.toggle("glass", style === "glass");
}

export function setClockFormat(format) {
  const options = { hour: "2-digit", minute: "2-digit", numberingSystem: "latn" };
  if (format === "12") options.hourCycle = "h12";
  if (format === "24") options.hourCycle = "h23";
  timeFormat = new Intl.DateTimeFormat(navigator.language, options);
  tick();
}

export function initializeClock() {
  setClockFormat("system");
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
  window.addEventListener("focus", tick);
}
