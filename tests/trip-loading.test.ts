import { expect, test } from "bun:test";
import { placesByDay } from "../web/src/lib/placesByDay";
import { snapshot } from "../web/src/lib/offline";
import type { TripStore } from "../web/src/lib/tripStore.svelte";
import type { Place } from "../web/src/lib/types";

test("el índice conserva las ideas y ordena cada día sin modificar los datos de origen", () => {
  const places = [
    { day: 2, position: 1, created: "2026-11-02" },
    { day: 0, position: 0, created: "2026-11-01" },
    { day: 2, position: 1, created: "2026-11-01" },
    { day: 2, position: 0, created: "2026-11-03" },
  ] as Place[];
  const original = [...places];
  const days = placesByDay(places);
  expect(days.get(0)).toEqual([original[1]]);
  expect(days.get(2)).toEqual([original[3], original[2], original[0]]);
  expect(places).toEqual(original);
});

test("se incluyen los 1.000 lugares de un viaje grande sin duplicados", () => {
  const places = Array.from({ length: 1000 }, (_, i) => ({ id: String(i), day: i % 20 + 1, position: i })) as Place[];
  const days = placesByDay(places);
  expect(days.size).toBe(20);
  expect(new Set([...days.values()].flat().map(p => p.id)).size).toBe(1000);
});

test("una copia sin conexión requiere el checklist completo y excluye los adjuntos", () => {
  const store = {
    trip: { id: "demo" }, places: [], stops: [], travelers: [], expenses: [], checklist: [], documents: [{ id: "privado" }],
    status: { stops: "ready", travelers: "ready", places: "ready", expenses: "ready" },
  } as unknown as TripStore;
  expect(() => snapshot(store)).toThrow();
  store.status.checklist = "error";
  expect(() => snapshot(store)).toThrow();
  store.status.checklist = "ready";
  store.status.documents = "error";
  expect(snapshot(store).checklist).toEqual([]);
  expect(snapshot(store)).not.toHaveProperty("documents");
});
