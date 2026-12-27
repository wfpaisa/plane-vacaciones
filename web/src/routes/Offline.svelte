<script lang="ts">
  import { untrack } from "svelte";
  import { copies, saveCopies } from "../lib/offline";
  import { dateRange, formatMoney } from "../lib/format";
  import { schedule } from "../lib/stops";
  import { tripPath } from "../lib/router.svelte";
  import { session } from "../lib/session.svelte";

  let { user, id }: { user: string; id?: string } = $props();
  let list = $state(untrack(() => copies(user)));
  let selected = $state(untrack(() => id));
  const current = $derived(list.find(c => c.trip.id === selected) ?? list[0]);
  function remove(id: string) {
    if (!confirm("¿Borrar la copia de este dispositivo?")) return;
    const next = list.filter(c => c.trip.id !== id);
    saveCopies(user, next);
    list = next;
  }
</script>

<article>
  <h1>Viajes guardados</h1>
  <p>Solo lectura · <a href={current ? tripPath(current.trip.id) : "#/"} onclick={() => setTimeout(() => location.reload(), 0)}>Volver al sitio</a></p>
  {#each list as c}
    <button class="btn sm" aria-pressed={current === c} onclick={() => selected = c.trip.id}>{c.trip.name}</button>
  {/each}
  {#if current}
    {@const t = current.trip}
    <h2>{t.name}</h2>
    <small>Copia del {new Date(current.saved).toLocaleString("es-CO")}</small>
    <p>{t.origin || ""} → {t.destination} · {dateRange(t.start_date, t.end_date)}</p>
    <p>{current.travelers.map(person => person.name).join(", ")}</p>
    <p>{t.notes}</p>
    <h3>Ruta</h3>
    {#each schedule(current.stops) as leg}
      <section class="card"><strong>Días {leg.firstDay}–{leg.lastDay} · {leg.stop.name}</strong>
        <p>{leg.stop.transport} · {leg.stop.address}</p>{leg.stop.notes}</section>
    {/each}
    <h3>Lugares</h3>
    {#each current.places as place}
      <section class="card"><strong>{place.day ? "Día " + place.day : "Idea"} {place.time} · {place.name}</strong>
        <p>{place.address}</p>{place.notes}</section>
    {/each}
    <h3>Checklist</h3>
    {#each current.checklist as item}<p>{item.kind === "group" ? (item.done ? "☑" : "☐") : ""} {item.title}
      {#if item.kind === "individual"}
        {#each current.travelers.filter(t => item.assign_all || item.assignees?.includes(t.id)) as person}
          <br />{item.checked_by?.includes(person.id) ? "☑" : "☐"} {person.name}
        {/each}
      {/if}</p>{/each}
    <h3>Gastos</h3>
    {#each current.expenses as e}<p>{e.title} · {formatMoney(e.amount, t.currency)} {e.status} {e.notes}</p>{/each}
    <button class="btn sm" onclick={() => remove(t.id)}>Borrar copia local</button>
  {:else}
    <p>Abre el resumen del viaje con internet y pulsa «Guardar sin conexión».</p>
  {/if}
  <button class="btn sm" onclick={() => session.logout()}>Cerrar sesión y borrar copias</button>
</article>

<style>
  article { margin: auto; max-width: 42rem; padding: 1.2rem; overflow-wrap: anywhere; }
  section { padding: 1rem; margin-bottom: .6rem; }
  p { margin: .6rem 0; white-space: pre-line; }
  h2, h3 { margin: 1.5rem 0 .6rem; }
  a { text-decoration: underline; }
  button { margin: .5rem .25rem .5rem 0; }
</style>
