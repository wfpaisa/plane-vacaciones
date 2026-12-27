<!-- Mapa de respaldo para dispositivos sin WebGL. No importa MapLibre ni su worker. -->
<script lang="ts">
  import * as L from "leaflet";
  import "leaflet/dist/leaflet.css";
  import { onMount, type ComponentProps } from "svelte";
  import { hasCoords } from "../lib/geo";
  import { SATELLITE_ATTRIBUTION, SATELLITE_TILES } from "../lib/mapTiles";
  import type TripMap from "./TripMap.svelte";

  let {
    places, legs = [], center, days, selected, focusStop, preview, showPlaces = true,
    controls = true, interactive = true, maxZoom = 15, inset,
    onMapClick, onSelect, onSelectStop, onReady, onFailure,
  }: ComponentProps<typeof TripMap> = $props();

  let container: HTMLDivElement;
  let map = $state.raw<L.Map>();
  let revision = $state(0);

  onMount(() => {
    const instance = L.map(container, {
      zoomControl: false, dragging: interactive, touchZoom: interactive, keyboard: interactive,
      scrollWheelZoom: interactive, doubleClickZoom: interactive, boxZoom: interactive,
    });
    instance.attributionControl.setPrefix(false);
    let loaded = false;
    const tiles = L.tileLayer(SATELLITE_TILES, {
      attribution: SATELLITE_ATTRIBUTION, maxZoom: 19, keepBuffer: 1,
    });
    tiles.once("tileload", () => { loaded = true; onReady?.(); });
    tiles.on("load", () => { if (!loaded) onFailure?.(); });
    tiles.addTo(instance);
    instance.on("click", ({ latlng }) => onMapClick?.(latlng.lat, latlng.lng));
    const observer = new ResizeObserver(() => {
      instance.invalidateSize();
      revision++;
    });
    observer.observe(container);
    map = instance;
    return () => { observer.disconnect(); tiles.off("load"); instance.remove(); };
  });

  $effect(() => {
    if (!map || !interactive || !controls) return;
    const zoom = L.control.zoom({ position: "bottomright", zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(map);
    return () => { zoom.remove(); };
  });

  $effect(() => {
    const instance = map;
    if (!instance) return;
    revision;
    const group = L.layerGroup().addTo(instance);
    const stops = legs.filter(l => hasCoords(l.stop));
    const visible = showPlaces ? places.filter(p => hasCoords(p) && (!days || days.includes(p.day))) : [];
    const points: L.LatLngExpression[] = stops.map(l => [l.stop.lat, l.stop.lng]);
    if (points.length > 1) L.polyline(points, { color: "#ffdc67", weight: 3, interactive: false }).addTo(group);

    function pin(point: { lat: number; lng: number; name: string }, city: boolean, active: boolean, click?: () => void) {
      const label = document.createElement("span");
      label.textContent = point.name;
      const marker = L.circleMarker(point, {
        radius: active ? 10 : city ? 8 : 6, weight: 2, color: "#fff",
        fillColor: active ? "#e56a00" : city ? "#17222d" : "#155bff",
        fillOpacity: 1, interactive, bubblingMouseEvents: false,
      }).addTo(group);
      marker.bindTooltip(label, { permanent: city || active, direction: "top", offset: [0, -8] });
      if (click) marker.on("click", click);
    }

    for (const { stop } of stops) pin(stop, true, stop.id === focusStop, () => onSelectStop?.(stop.id));
    for (const p of visible) {
      points.push([p.lat, p.lng]);
      pin(p, false, p.id === selected, () => onSelect?.(p.id));
    }
    if (preview) pin(preview, false, true);
    const target = preview ?? visible.find(p => p.id === selected) ?? stops.find(l => l.stop.id === focusStop)?.stop;
    const bounds = target ? L.latLngBounds([target]) : L.latLngBounds(points);
    const { x, y } = instance.getSize();
    const pad = inset && x > inset.left + inset.right + 60 && y > inset.top + inset.bottom + 60 ? inset : null;
    if (bounds.isValid()) {
      instance.fitBounds(bounds, {
        paddingTopLeft: pad ? [pad.left, pad.top] : [24, 24],
        paddingBottomRight: pad ? [pad.right, pad.bottom] : [24, 24],
        maxZoom: target ? 16 : maxZoom, animate: false,
      });
    } else if (center && hasCoords(center)) instance.setView(center, 11);
    else instance.setView([20, -30], 2);
    return () => { group.remove(); };
  });
</script>

<div class="basic-map" bind:this={container} role="region" aria-label="Mapa satelital básico"></div>

<style>
  .basic-map { width: 100%; height: 100%; background: var(--canvas); }
  .basic-map :global(.leaflet-tooltip) { font: 600 .8125rem var(--font); padding: .25rem .5rem; }
</style>
