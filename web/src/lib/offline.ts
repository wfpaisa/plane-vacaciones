import type { TripStore } from "./tripStore.svelte";

const prefix = "vacaciones-offline-v1:";
export function snapshot(store: TripStore) {
  const { trip, stops, places, expenses, checklist, travelers } = store;
  if (!trip || store.loading || store.error) throw new Error("Viaje sin cargar");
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
