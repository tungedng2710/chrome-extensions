const dragThreshold = 6;
const shortcutSelector = "button[data-shortcut-id]";

function closestSlot(grid, x, y) {
  const bounds = grid.getBoundingClientRect();
  if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) return;

  let closest;
  let distance = Infinity;
  for (const item of grid.children) {
    const rect = item.getBoundingClientRect();
    const nextDistance = Math.hypot(x - rect.left - rect.width / 2, y - rect.top - rect.height / 2);
    if (nextDistance < distance) {
      closest = item;
      distance = nextDistance;
    }
  }

  // The Add shortcut tile stays at the end of the grid.
  return closest?.firstElementChild.matches(shortcutSelector) ? closest : closest?.previousElementSibling;
}

export function enableShortcutDragging(grid, moveShortcut) {
  let drag;
  let suppressClick = false;

  function cancelDrag() {
    if (!drag) return;
    const { control, pointerId, target } = drag;
    drag = undefined;
    control.classList.remove("is-dragging");
    control.style.removeProperty("transform");
    target?.classList.remove("shortcut-drop-target");
    grid.classList.remove("is-reordering");
    if (control.hasPointerCapture(pointerId)) control.releasePointerCapture(pointerId);
  }

  grid.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    const control = event.target.closest(shortcutSelector);
    if (drag || !control || !grid.hasAttribute("data-reorderable")) return;
    drag = { control, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  });

  window.addEventListener("pointermove", (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const offsetX = event.clientX - drag.x;
    const offsetY = event.clientY - drag.y;
    if (!suppressClick) {
      if (Math.hypot(offsetX, offsetY) < dragThreshold) return;
      suppressClick = true;
      drag.control.setPointerCapture(event.pointerId);
      drag.control.classList.add("is-dragging");
      grid.classList.add("is-reordering");
    }

    const slot = closestSlot(grid, event.clientX, event.clientY);
    const target = slot === drag.control.parentElement ? undefined : slot;
    if (target !== drag.target) {
      drag.target?.classList.remove("shortcut-drop-target");
      target?.classList.add("shortcut-drop-target");
      drag.target = target;
    }
    drag.control.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  });

  window.addEventListener("pointerup", (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const from = drag.control.dataset.shortcutId;
    const target = suppressClick && closestSlot(grid, event.clientX, event.clientY);
    const to = target ? target.firstElementChild.dataset.shortcutId : undefined;
    cancelDrag();
    if (to && from !== to) moveShortcut(from, to);
  });

  window.addEventListener("pointercancel", (event) => {
    if (drag?.pointerId === event.pointerId) cancelDrag();
  });
  grid.addEventListener("lostpointercapture", (event) => {
    if (drag?.pointerId === event.pointerId && drag.control === event.target) cancelDrag();
  });
  window.addEventListener("blur", cancelDrag);
  grid.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drag) cancelDrag();
  });

  grid.addEventListener("click", (event) => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  return cancelDrag;
}
