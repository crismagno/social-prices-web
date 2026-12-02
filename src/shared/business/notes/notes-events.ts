// Fired on the window whenever a note is created, changed or removed, so what
// is shown outside the notes page (the menu's reminder) follows it at once.
const NOTES_CHANGED_EVENT: string = "notes:changed";

export const notifyNotesChanged = (): void => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(NOTES_CHANGED_EVENT));
  }
};

/** Listens for changed notes; returns what removes the listener. */
export const onNotesChanged = (listener: () => void): (() => void) => {
  window.addEventListener(NOTES_CHANGED_EVENT, listener);

  return () => window.removeEventListener(NOTES_CHANGED_EVENT, listener);
};
