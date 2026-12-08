import { setClockFormat } from "./clock.js";
import { observePreference, updatePreference } from "./storage.js";
import { element, showStorageError } from "./ui.js";

const defaultWallpaper = "Alpine Dusk";
const defaultDimming = { stock: 15, custom: 40 };
const settings = element("settings");
const video = element("wallpaper-video");
const photo = element("wallpaper-image");
const preview = element("preview-image");
const previewPanel = element("wallpaper-preview");
const videoIcon = element("preview-video-icon");
const wallpaperInput = element("wallpaper-file");
const mediaStatus = element("media-status");
const chooseWallpaper = element("choose-wallpaper");
const resetWallpaper = element("reset-wallpaper");
const dimControl = element("wallpaper-dim");
const formatControl = element("clock-format");
const playbackButton = element("playback");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let wallpaper;
let wallpaperUrl;
let playbackChoice;
let dimmingPreference;
let wallpaperBusy = false;

function syncPlaybackButton() {
  const playing = !video.paused;
  const label = playing ? "Pause wallpaper video" : "Play wallpaper video";
  playbackButton.setAttribute("aria-label", label);
  playbackButton.title = label;
  element("playback-icon").setAttribute("href", `assets/icons.svg#${playing ? "pause" : "play"}`);
}

function syncPlayback() {
  if (!video.hasAttribute("src")) return;
  if (!document.hidden && (playbackChoice ?? !reducedMotion.matches)) {
    video.play().catch(syncPlaybackButton);
  } else {
    video.pause();
  }
}

function renderWallpaper(value) {
  wallpaper = value;
  renderDimming(dimmingPreference);
  video.pause();
  video.hidden = true;
  video.removeAttribute("src");
  video.load();
  photo.hidden = true;
  preview.hidden = true;
  photo.removeAttribute("src");
  preview.removeAttribute("src");
  if (wallpaperUrl) URL.revokeObjectURL(wallpaperUrl);
  wallpaperUrl = value ? URL.createObjectURL(value.file) : undefined;

  const isVideo = value?.kind === "video";
  playbackChoice = undefined;
  playbackButton.hidden = !isVideo;
  previewPanel.classList.toggle("is-video", isVideo);
  videoIcon.hidden = !isVideo;
  if (isVideo) {
    video.src = wallpaperUrl;
    syncPlayback();
  } else if (value) {
    photo.src = wallpaperUrl;
    preview.src = wallpaperUrl;
    photo.hidden = false;
    preview.hidden = false;
  }

  const name = value?.file.name || defaultWallpaper;
  const nameLabel = element("wallpaper-name");
  nameLabel.textContent = name;
  nameLabel.title = name;
  mediaStatus.textContent = name;
  resetWallpaper.disabled = wallpaperBusy || !value;
  syncPlaybackButton();
}

function renderDimming(preference) {
  dimmingPreference = preference;
  const value = preference ?? (wallpaper ? defaultDimming.custom : defaultDimming.stock);
  document.documentElement.style.setProperty("--wallpaper-dim", value / 100);
  element("dimming-value").textContent = `${value}%`;
  dimControl.value = value;
}

async function checkImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function checkVideo(file) {
  const probe = document.createElement("video");
  const url = URL.createObjectURL(file);
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => finish(new Error("Video loading timed out.")), 8000);
      function finish(error) {
        clearTimeout(timeout);
        probe.onloadeddata = probe.onerror = null;
        if (error) reject(error);
        else resolve();
      }
      probe.preload = "auto";
      probe.muted = true;
      probe.onloadeddata = () => finish(probe.videoWidth ? null : new Error("No video track."));
      probe.onerror = () => finish(new Error("Video decoding failed."));
      probe.src = url;
      probe.load();
    });
  } finally {
    probe.removeAttribute("src");
    probe.load();
    URL.revokeObjectURL(url);
  }
}

async function saveWallpaper(file) {
  wallpaperBusy = true;
  chooseWallpaper.disabled = resetWallpaper.disabled = true;
  mediaStatus.textContent = file ? "Preparing wallpaper…" : "Restoring wallpaper…";
  try {
    let next;
    if (file) {
      const isVideo = file.type.startsWith("video/") ||
        (!file.type.startsWith("image/") && /\.(mp4|m4v|webm|mov|ogv|mkv|avi)$/i.test(file.name));
      try {
        if (isVideo) await checkVideo(file);
        else await checkImage(file);
      } catch {
        mediaStatus.textContent = isVideo
          ? "This video couldn't play. Try a browser-supported MP4 or WebM."
          : "This image couldn't open. Try a PNG, JPEG, or WebP.";
        return;
      }
      next = { kind: isVideo ? "video" : "image", file };
    }
    await updatePreference("wallpaper", () => next);
  } catch (error) {
    mediaStatus.textContent = error?.name === "QuotaExceededError"
      ? "There isn't enough space here for this wallpaper. Try a smaller file."
      : "The wallpaper couldn't be saved in this browser.";
  } finally {
    wallpaperBusy = false;
    chooseWallpaper.disabled = false;
    resetWallpaper.disabled = !wallpaper;
  }
}

function openSettings(focusTarget) {
  if (!settings.open) settings.showModal();
  focusTarget?.focus();
}

export function initializeCustomization() {
  mediaStatus.textContent = defaultWallpaper;
  observePreference("wallpaper", renderWallpaper, showStorageError);
  observePreference("dimming", renderDimming, showStorageError);
  observePreference("clockFormat", (value = "system") => {
    formatControl.value = value;
    setClockFormat(value);
  }, showStorageError);

  element("customize").addEventListener("click", () => openSettings());
  element("wallpaper-settings").addEventListener("click", () => openSettings(chooseWallpaper));
  chooseWallpaper.addEventListener("click", () => wallpaperInput.click());
  resetWallpaper.addEventListener("click", () => saveWallpaper());
  wallpaperInput.addEventListener("change", () => {
    const file = wallpaperInput.files[0];
    wallpaperInput.value = "";
    if (file) saveWallpaper(file);
  });

  dimControl.addEventListener("input", () => renderDimming(dimControl.valueAsNumber));
  dimControl.addEventListener("change", () => {
    const value = dimControl.valueAsNumber;
    updatePreference("dimming", () => value).catch(showStorageError);
  });
  formatControl.addEventListener("change", () => {
    const value = formatControl.value;
    updatePreference("clockFormat", () => value).catch(showStorageError);
  });

  playbackButton.addEventListener("click", () => {
    playbackChoice = video.paused;
    syncPlayback();
  });
  video.addEventListener("loadeddata", () => { video.hidden = false; });
  video.addEventListener("play", syncPlaybackButton);
  video.addEventListener("pause", syncPlaybackButton);
  video.addEventListener("error", () => {
    if (video.hasAttribute("src")) {
      video.hidden = true;
      playbackButton.hidden = true;
      mediaStatus.textContent = "This video couldn't play. Restore the default or choose another file.";
    }
  });
  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", () => {
    playbackChoice = undefined;
    syncPlayback();
  });
}
