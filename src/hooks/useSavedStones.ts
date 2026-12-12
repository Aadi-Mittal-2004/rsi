import { useSyncExternalStore } from "react";

const key = "roop.catalogue.saved";
const changed = "roop:saved-stones";
let fallback: string | undefined;

function snapshot() {
  try { return fallback ?? localStorage.getItem(key) ?? "[]"; }
  catch { return fallback ?? "[]"; }
}

function subscribe(update: () => void) {
  window.addEventListener(changed, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener("storage", update);
  };
}

function parse(raw: string): string[] {
  try {
    const ids = JSON.parse(raw);
    return Array.isArray(ids) ? [...new Set(ids.filter(id => typeof id === "string"))] : [];
  } catch { return []; }
}

function toggleSaved(id: string) {
  const ids = parse(snapshot());
  const next = JSON.stringify(ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  try {
    localStorage.setItem(key, next);
    fallback = undefined;
  } catch { fallback = next; }
  window.dispatchEvent(new Event(changed));
}

export function useSavedStones() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  return { saved: parse(raw), toggleSaved };
}
