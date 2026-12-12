import { useEffect, useSyncExternalStore } from "react";

const key = "roop.stone-market";
const changed = "roop:market";
let detected = "";
let temporary: string | undefined;
let started = false;

function preference() {
  try { return temporary ?? localStorage.getItem(key) ?? "auto"; }
  catch { return temporary ?? "auto"; }
}
function notify() { window.dispatchEvent(new Event(changed)); }
function subscribe(fn: () => void) {
  window.addEventListener(changed, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(changed, fn);
    window.removeEventListener("storage", fn);
  };
}
function select(country: string) {
  try { localStorage.setItem(key, country); temporary = undefined; }
  catch { temporary = country; }
  notify();
}

async function detect() {
  if (started) return;
  started = true;
  let country = "";
  try { country = new Intl.Locale(navigator.language).region ?? ""; } catch { /* default to Roop names */ }
  if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    try {
      const result = await fetch("/api/market", { cache: "no-store", signal: AbortSignal.timeout(2000) });
      if (result.ok && result.headers.get("content-type")?.includes("application/json")) {
        const data = await result.json();
        if (/^[A-Z]{2}$/.test(data.country)) country = data.country;
      }
    } catch { /* Browser region is sufficient when the edge is unavailable. */ }
  }
  detected = country;
  notify();
}

export function useStoneMarket() {
  const choice = useSyncExternalStore(subscribe, preference, () => "auto");
  const region = useSyncExternalStore(subscribe, () => detected, () => "");
  useEffect(() => { if (choice === "auto") void detect(); }, [choice]);
  return { choice, market: choice === "auto" ? region : choice, select };
}
