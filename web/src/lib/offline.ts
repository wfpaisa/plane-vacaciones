import type { TripStore } from "./tripStore.svelte";

const prefix = "vacaciones-offline-v1:";
export function snapshot(store: TripStore) {
  const { trip, stops, places, expenses, checklist, travelers } = store;
  const complete = [store.status.stops, store.status.places, store.status.expenses, store.status.travelers, store.status.checklist]
    .every(status => status === "ready");
  if (!trip || store.loading || store.error || !complete) throw new Error("Viaje sin cargar");
  return { trip, stops, places, expenses, checklist, travelers: travelers.map(({ id, name }) => ({ id, name })), saved: Date.now() };
}
export type Copy = ReturnType<typeof snapshot>;

export function copies(user: string): Copy[] {
  try {
    return JSON.parse(localStorage.getItem(prefix + user) || "[]");
  } catch { return []; }
}

export function saveCopies(user: string, data: Copy[]) {
  if (data.length) localStorage.setItem(prefix + user, JSON.stringify(data));
  else localStorage.removeItem(prefix + user);
}
