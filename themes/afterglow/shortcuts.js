import { getCachedFavicon } from "./favicons.js";
import { enableShortcutDragging } from "./shortcut-drag.js";
import { observePreference, updatePreference } from "./storage.js";
import { element, icon, showStorageError, showToast } from "./ui.js";

const shortcutLimit = 10;
const defaultShortcuts = [
  { id: "webstore", name: "Chrome Web Store", url: "https://chromewebstore.google.com/" },
  { id: "github", name: "GitHub", url: "https://github.com/" },
  { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com/" },
  { id: "claude", name: "Claude", url: "https://claude.ai/" },
  { id: "huggingface", name: "Hugging Face", url: "https://huggingface.co/" },
  { id: "portfolio", name: "Portfolio", url: "https://tungedng2710.github.io/" },
];
const bundledIcons = new Map(defaultShortcuts.map(({ url, id }) => [new URL(url).hostname, id]));
bundledIcons.set("flow.google.com", "flow");

const grid = element("shortcut-grid");
const editButton = element("edit-shortcuts");
const reorderHint = element("shortcut-reorder-hint");
const reorderStatus = element("shortcut-reorder-status");
const dialog = element("shortcut-dialog");
const form = element("shortcut-form");
const nameInput = element("shortcut-name");
const urlInput = element("shortcut-url");
const errorText = element("shortcut-error");
const removeButton = element("remove-shortcut");
const saveButton = element("save-shortcut");

let shortcuts = defaultShortcuts;
let editing = false;
let selectedId;
let busy = false;
let cancelDrag;

function normalizeUrl(input) {
  const address = input.trim();
  if (/^[a-z][a-z\d+.-]*:/i.test(address) && !/^https?:\/\//i.test(address) &&
      !/^[^/:?#\s]+:\d+(?:[/?#]|$)/.test(address)) return null;

  try {
    const url = new URL(/^https?:\/\//i.test(address) ? address : `https://${address}`);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

function slotIcon(shortcut) {
  const tile = document.createElement("span");
  tile.className = "shortcut-icon";
  tile.setAttribute("aria-hidden", "true");
  if (!shortcut) {
    tile.dataset.icon = "plus";
    tile.append(icon("plus"));
    return tile;
  }

  const url = new URL(shortcut.url);
  const site = bundledIcons.get(url.hostname.replace(/^www\./, ""));
  if (site) tile.dataset.icon = site;

  const initial = document.createElement("span");
  initial.textContent = Array.from(shortcut.name)[0]?.toLocaleUpperCase() ?? "";
  const favicon = document.createElement("img");
  favicon.className = "shortcut-favicon";
  favicon.alt = "";
  favicon.draggable = false;
  favicon.hidden = true;
  favicon.decoding = "async";
  favicon.referrerPolicy = "no-referrer";
  favicon.addEventListener("load", () => {
    initial.hidden = true;
    favicon.hidden = false;
  }, { once: true });
  tile.append(initial, favicon);
  if (site) {
    favicon.src = `assets/${site}-favicon.png`;
  } else {
    getCachedFavicon(url.href).then((cached) => {
      if (favicon.isConnected) favicon.src = cached ?? new URL("/favicon.ico", url).href;
    });
  }
  return tile;
}

function editBadge() {
  const badge = document.createElement("span");
  badge.className = "shortcut-edit-badge";
  badge.append(icon("pencil"));
  return badge;
}

function shortcutTile(shortcut) {
  const control = document.createElement(editing || !shortcut ? "button" : "a");
  control.className = "shortcut";
  if (control instanceof HTMLButtonElement) {
    control.type = "button";
    control.addEventListener("click", () => openEditor(shortcut));
  } else {
    control.href = shortcut.url;
  }

  if (shortcut) {
    control.dataset.shortcutId = shortcut.id;
    control.title = shortcut.name;
    if (editing) {
      control.setAttribute("aria-label", `Edit ${shortcut.name}`);
      if (shortcuts.length > 1) control.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight");
    }
  } else {
    control.id = "add-shortcut";
    control.title = `Add shortcut (${shortcuts.length} of ${shortcutLimit} used)`;
  }

  const tile = slotIcon(shortcut);
  if (editing && shortcut) tile.append(editBadge());

  const label = document.createElement("span");
  label.className = "shortcut-label";
  label.textContent = shortcut?.name ?? "Add shortcut";
  control.append(tile, label);

  const item = document.createElement("li");
  item.append(control);
  return item;
}

function editorTrigger(id) {
  return id
    ? grid.querySelector(`[data-shortcut-id="${CSS.escape(id)}"]`)
    : element("add-shortcut");
}

function renderShortcuts(value = defaultShortcuts) {
  cancelDrag?.();
  const active = document.activeElement;
  const restoreFocus = grid.contains(active);
  const activeId = active?.dataset.shortcutId;
  shortcuts = value;
  if (!shortcuts.length) editing = false;
  const reorderable = editing && shortcuts.length > 1;
  grid.toggleAttribute("data-reorderable", reorderable);
  reorderHint.hidden = !reorderable;
  editButton.disabled = !shortcuts.length;
  editButton.setAttribute("aria-pressed", String(editing));
  editButton.querySelector("span").textContent = editing ? "Done" : "Edit";
  editButton.querySelector("use").setAttribute("href", `assets/icons.svg#${editing ? "check" : "pencil"}`);

  const tiles = shortcuts.map(shortcutTile);
  if (shortcuts.length < shortcutLimit) tiles.push(shortcutTile());
  grid.style.setProperty("--shortcut-columns", tiles.length);
  grid.replaceChildren(...tiles);
  if (restoreFocus) (editorTrigger(activeId) ?? editButton).focus();
}

function setError(message = "") {
  errorText.textContent = message;
  errorText.hidden = !message;
}

function openEditor(shortcut) {
  selectedId = shortcut?.id;
  element("shortcut-dialog-title").textContent = shortcut ? "Edit shortcut" : "Add shortcut";
  nameInput.value = shortcut?.name ?? "";
  urlInput.value = shortcut?.url ?? "";
  removeButton.hidden = !shortcut;
  setError();
  dialog.showModal();
}

async function saveChange(change) {
  if (busy) return;
  busy = true;
  saveButton.disabled = removeButton.disabled = true;
  setError();

  try {
    await updatePreference("shortcuts", (current = defaultShortcuts) => change(current));
    dialog.close();
  } catch (error) {
    setError(error instanceof Error && error.name === "ShortcutError"
      ? error.message : "The shortcut couldn't be saved in this browser.");
  } finally {
    busy = false;
    saveButton.disabled = removeButton.disabled = false;
  }
}

function shortcutError(message) {
  const error = new Error(message);
  error.name = "ShortcutError";
  return error;
}

async function moveShortcut(id, targetId) {
  const from = shortcuts.findIndex((shortcut) => shortcut.id === id);
  const to = shortcuts.findIndex((shortcut) => shortcut.id === targetId);
  if (from < 0 || to < 0 || from === to) return;

  const afterTarget = from < to;
  try {
    const updated = await updatePreference("shortcuts", (current = defaultShortcuts) => {
      const moved = current.find((shortcut) => shortcut.id === id);
      const remaining = current.filter((shortcut) => shortcut.id !== id);
      const targetIndex = remaining.findIndex((shortcut) => shortcut.id === targetId);
      if (!moved || targetIndex < 0) throw shortcutError("A shortcut was removed in another tab.");
      remaining.splice(targetIndex + Number(afterTarget), 0, moved);
      return remaining;
    });
    const index = updated.findIndex((shortcut) => shortcut.id === id);
    reorderStatus.textContent = `Moved ${updated[index].name} to position ${index + 1} of ${updated.length}.`;
  } catch (error) {
    showToast(error instanceof Error && error.name === "ShortcutError"
      ? error.message : "The shortcut order couldn't be saved.");
  }
}

export function initializeShortcuts() {
  cancelDrag = enableShortcutDragging(grid, moveShortcut);
  const ready = observePreference("shortcuts", renderShortcuts, () => {
    renderShortcuts();
    showStorageError();
  });

  grid.addEventListener("keydown", (event) => {
    if (!grid.hasAttribute("data-reorderable") || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const id = event.target.closest("button[data-shortcut-id]")?.dataset.shortcutId;
    if (!id) return;
    event.preventDefault();
    const index = shortcuts.findIndex((shortcut) => shortcut.id === id);
    const target = shortcuts[index + (event.key === "ArrowLeft" ? -1 : 1)];
    if (target) moveShortcut(id, target.id);
  });

  editButton.addEventListener("click", () => {
    editing = !editing;
    renderShortcuts(shortcuts);
  });
  element("cancel-shortcut").addEventListener("click", () => {
    if (!busy) dialog.close();
  });
  dialog.addEventListener("cancel", (event) => {
    if (busy) event.preventDefault();
  });
  dialog.querySelector('form[method="dialog"]').addEventListener("submit", (event) => {
    if (busy) event.preventDefault();
  });
  dialog.addEventListener("close", () => {
    (editorTrigger(selectedId) ?? element("add-shortcut") ?? editButton).focus();
  });

  form.addEventListener("input", () => setError());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const url = normalizeUrl(urlInput.value);
    if (!name || !url) {
      setError(name ? "Enter a valid HTTP or HTTPS website address." : "Enter a shortcut name.");
      (name ? urlInput : nameInput).focus();
      return;
    }

    const id = selectedId;
    saveChange((current) => {
      if (id) {
        if (!current.some((shortcut) => shortcut.id === id)) {
          throw shortcutError("This shortcut was removed in another tab.");
        }
        return current.map((shortcut) => shortcut.id === id ? { id, name, url } : shortcut);
      }
      if (current.length >= shortcutLimit) {
        throw shortcutError(`You can save up to ${shortcutLimit} shortcuts. Remove one to make room.`);
      }
      return [...current, { id: crypto.randomUUID(), name, url }];
    });
  });
  removeButton.addEventListener("click", () => {
    const id = selectedId;
    saveChange((current) => current.filter((shortcut) => shortcut.id !== id));
  });
  return ready;
}
