import { initializeCalendar } from "./calendar.js";
import { initializeClock } from "./clock.js";
import { initializeCustomization } from "./customization.js";
import { initializeShortcuts } from "./shortcuts.js";
import { element, icon } from "./ui.js";

const googleApps = [
  ["Search", "https://www.google.com/", "google"],
  ["Gmail", "https://mail.google.com/mail/", "gmail"],
  ["Drive", "https://drive.google.com/", "drive"],
  ["YouTube", "https://www.youtube.com/", "youtube"],
  ["Maps", "https://maps.google.com/", "maps"],
  ["Calendar", "https://calendar.google.com/", "calendar-app"],
  ["Photos", "https://photos.google.com/", "photos"],
  ["Docs", "https://docs.google.com/", "docs"],
  ["Sheets", "https://sheets.google.com/", "sheets"],
  ["Gemini", "https://gemini.google.com/", "gemini"],
];

function initializeGoogleApps() {
  const links = googleApps.map(([name, url, graphic]) => {
    const link = document.createElement("a");
    link.href = url;
    link.className = "app-link";
    const tile = document.createElement("span");
    tile.className = "app-icon";
    tile.append(icon(graphic));
    link.append(tile, name);
    return link;
  });
  element("app-links").replaceChildren(...links);
}

async function waitForWallpaper() {
  const photo = element("wallpaper-image");
  if (!photo.hasAttribute("src")) return;
  // Give the saved image a head start without delaying the controls for a slow decode.
  let timeout;
  await Promise.race([
    photo.decode().catch(() => {}),
    new Promise((resolve) => { timeout = setTimeout(resolve, 150); }),
  ]);
  clearTimeout(timeout);
}

const calendarReady = initializeCalendar();
initializeClock();
const customizationReady = initializeCustomization();
const shortcutsReady = initializeShortcuts();
initializeGoogleApps();

await Promise.all([calendarReady, customizationReady, shortcutsReady]);
await waitForWallpaper();
element("wallpaper").hidden = false;
element("dashboard").hidden = false;
