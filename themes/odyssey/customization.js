import { setClockFormat, setClockStyle } from "./clock.js";
import { observePreference, updatePreference } from "./storage.js";
import { element, icon, showStorageError } from "./ui.js";

const defaultPreset = { id: "wooden-horse", name: "The Wooden Horse", dimming: 10, resolution: "5K" };
const builtInWallpapers = [
  defaultPreset,
  { id: "goddess", name: "The Goddess", dimming: 10, resolution: "4K" },
  { id: "guardians", name: "The Guardians", dimming: 35, resolution: "4K" },
  { id: "agamemnon", name: "Agamemnon", dimming: 15, resolution: "8K" },
];
const wallpaperById = new Map(builtInWallpapers.map((preset) => [preset.id, preset]));
// Preserve the selected slot for profiles that had the previous wallpaper.
wallpaperById.set("voyage", wallpaperById.get("agamemnon"));
const settings = element("settings");
const wallpaper = element("wallpaper");
const video = element("wallpaper-video");
const photo = element("wallpaper-image");
const preview = element("preview-image");
const previewPanel = element("wallpaper-preview");
const videoIcon = element("preview-video-icon");
const wallpaperInput = element("wallpaper-file");
const mediaStatus = element("media-status");
const chooseWallpaper = element("choose-wallpaper");
const resetWallpaper = element("reset-wallpaper");
const presetPicker = element("wallpaper-presets");
const presetGrid = element("wallpaper-preset-grid");
const dimControl = element("wallpaper-dim");
const formatControl = element("clock-format");
const clockStylePicker = element("clock-styles");
const clockStyleOptions = Array.from(clockStylePicker.querySelectorAll('input[type="radio"]'));
const defaultClockStyle = clockStyleOptions.find((option) => option.defaultChecked);
const playbackButton = element("playback");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let selectedPreset = defaultPreset;
let wallpaperUrl;
let playbackChoice;
let dimmingPreference;
let wallpaperBusy = false;
let savedClockStyle = defaultClockStyle;

function presetImage(preset, thumbnail = false) {
  return `assets/wallpapers/${preset.id}${thumbnail ? "-thumb" : ""}.webp`;
}

function updatePresetSelection() {
  for (const input of presetGrid.querySelectorAll("input")) {
    input.checked = input.value === selectedPreset?.id;
  }
}

function renderPresetPicker() {
  presetGrid.replaceChildren(...builtInWallpapers.map((preset) => {
    const option = document.createElement("label");
    option.className = "wallpaper-option";

    const input = document.createElement("input");
    input.className = "visually-hidden";
    input.type = "radio";
    input.name = "wallpaper-preset";
    input.value = preset.id;

    const thumbnail = document.createElement("img");
    thumbnail.alt = "";
    thumbnail.loading = "lazy";
    thumbnail.src = presetImage(preset, true);

    const caption = document.createElement("span");
    caption.className = "wallpaper-option-caption";
    caption.textContent = preset.name;
    if (preset.resolution) {
      const resolution = document.createElement("span");
      resolution.className = "wallpaper-option-resolution";
      resolution.textContent = preset.resolution;
      caption.append(" ", resolution);
    }

    const check = document.createElement("span");
    check.className = "wallpaper-option-check";
    check.append(icon("check"));
    option.append(input, thumbnail, caption, check);
    return option;
  }));
  updatePresetSelection();
}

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
  const file = value?.file;
  selectedPreset = file ? undefined : wallpaperById.get(value?.id) ?? defaultPreset;
  wallpaper.classList.toggle("is-default", selectedPreset === defaultPreset);
  updatePresetSelection();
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
  wallpaperUrl = file ? URL.createObjectURL(file) : undefined;

  const isVideo = Boolean(file && value.kind === "video");
  const imageSource = selectedPreset && selectedPreset !== defaultPreset ? presetImage(selectedPreset) : wallpaperUrl;
  playbackChoice = undefined;
  playbackButton.hidden = !isVideo;
  previewPanel.classList.toggle("is-video", isVideo);
  videoIcon.hidden = !isVideo;
  if (isVideo) {
    video.src = wallpaperUrl;
    syncPlayback();
  } else if (imageSource) {
    photo.src = imageSource;
    preview.src = imageSource;
    photo.hidden = false;
    preview.hidden = false;
  }

  const name = file?.name || selectedPreset?.name || defaultPreset.name;
  const nameLabel = element("wallpaper-name");
  nameLabel.textContent = name;
  nameLabel.title = name;
  mediaStatus.textContent = name;
  resetWallpaper.disabled = wallpaperBusy || selectedPreset === defaultPreset;
  syncPlaybackButton();
}

function renderDimming(preference) {
  dimmingPreference = preference;
  const value = preference ?? selectedPreset?.dimming ?? 40;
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

async function saveWallpaper({ file, preset = defaultPreset } = {}) {
  if (wallpaperBusy) return;
  const focusedPreset = presetPicker.contains(document.activeElement) ? document.activeElement : undefined;
  wallpaperBusy = true;
  chooseWallpaper.disabled = resetWallpaper.disabled = presetPicker.disabled = true;
  mediaStatus.textContent = file ? "Preparing wallpaper…" : "Applying wallpaper…";
  try {
    let next = preset === defaultPreset ? undefined : { kind: "preset", id: preset.id };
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
    resetWallpaper.disabled = selectedPreset === defaultPreset;
    presetPicker.disabled = false;
    updatePresetSelection();
    if (focusedPreset && settings.open && document.activeElement === document.body) {
      focusedPreset.focus({ preventScroll: true });
    }
  }
}

function openSettings(focusTarget) {
  if (!settings.open) settings.showModal();
  focusTarget?.focus();
}

export function initializeCustomization() {
  mediaStatus.textContent = defaultPreset.name;
  renderPresetPicker();
  const wallpaperReady = observePreference("wallpaper", renderWallpaper, showStorageError);
  const dimmingReady = observePreference("dimming", renderDimming, showStorageError);
  const clockFormatReady = observePreference("clockFormat", (value = "system") => {
    formatControl.value = value;
    setClockFormat(value);
  }, showStorageError);
  const clockStyleReady = observePreference("clockStyle", (value) => {
    savedClockStyle = clockStyleOptions.find((option) => option.value === value) ?? defaultClockStyle;
    savedClockStyle.checked = true;
    setClockStyle(savedClockStyle.value);
  }, showStorageError);

  element("customize").addEventListener("click", () => openSettings());
  element("wallpaper-settings").addEventListener("click", () => openSettings(chooseWallpaper));
  chooseWallpaper.addEventListener("click", () => wallpaperInput.click());
  resetWallpaper.addEventListener("click", () => saveWallpaper());
  wallpaperInput.addEventListener("change", () => {
    const file = wallpaperInput.files[0];
    wallpaperInput.value = "";
    if (file) saveWallpaper({ file });
  });
  presetPicker.addEventListener("change", (event) => {
    const preset = wallpaperById.get(event.target.value);
    if (preset) saveWallpaper({ preset });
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
  clockStylePicker.addEventListener("change", (event) => {
    const value = event.target.value;
    updatePreference("clockStyle", () => value).catch(() => {
      savedClockStyle.checked = true;
      showStorageError();
    });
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
  return Promise.all([wallpaperReady, dimmingReady, clockFormatReady, clockStyleReady]);
}
