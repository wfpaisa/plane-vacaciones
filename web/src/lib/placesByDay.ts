import type { Place } from "./types";

export function placesByDay(places: Place[]) {
  const days = new Map<number, Place[]>();
  for (const place of places) {
    const items = days.get(place.day);
    if (items) items.push(place);
    else days.set(place.day, [place]);
  }
  for (const items of days.values()) {
    items.sort((a, b) => a.position - b.position || a.created.localeCompare(b.created));
  }
  return days;
}
