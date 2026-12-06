/**
 * Switches text-placeholder date inputs to type="date" if needed and opens
 * the native browser calendar picker when supported.
 */
export function openDatePicker(inputEl) {
  if (!inputEl) return;
  if (inputEl.type !== "date") {
    inputEl.type = "date";
  }
  try {
    inputEl.showPicker?.();
  } catch {
    // Ignore browsers or states where showPicker() throws or is unsupported.
  }
}

/**
 * Click handler for date input wrapper containers so clicking the box,
 * icon, or input itself focuses the target input and opens its calendar.
 */
export function handleDateContainerClick(event) {
  const inputEl =
    event.target instanceof HTMLInputElement
      ? event.target
      : event.currentTarget?.querySelector("input");
  if (!inputEl) return;
  if (event.target !== inputEl) {
    inputEl.focus();
  }
  openDatePicker(inputEl);
}
