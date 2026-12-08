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

initializeClock();
initializeCustomization();
initializeShortcuts();
initializeGoogleApps();
