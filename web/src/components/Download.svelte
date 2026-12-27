<script lang="ts">
  import { copies, saveCopies, snapshot } from "../lib/offline";
  import { session } from "../lib/session.svelte";
  import type { TripStore } from "../lib/tripStore.svelte";

  let { store }: { store: TripStore } = $props();
  const savedDate = () => copies(session.user!.id).find(c => c.trip.id === store.id)?.saved;
  let saved = $state(savedDate());
  let message = $state("");
  let busy = $state(false);

  async function download() {
    busy = true;
    const user = session.user?.id;
    try {
      await store.ensure("checklist");
      if (store.status.checklist !== "ready") {
        message = "Falta el checklist. Vuelve a intentar la descarga.";
        return;
      }
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => setTimeout(reject, 12000)),
      ]);
      if (!user || session.user?.id !== user) return;
      const copy = snapshot(store);
      saveCopies(user, [copy, ...copies(user).filter(c => c.trip.id !== store.id)]);
      saved = copy.saved;
      message = "Copia lista. Puedes probarla en modo avión.";
    } catch {
      message = "No se pudo guardar. Comprueba la conexión, el espacio y que uses la versión publicada por HTTPS.";
    } finally { busy = false; }
  }
</script>

<details class="card">
  <summary>Instalar y usar sin conexión {saved ? "· Guardado" : ""}</summary>
  <p>En Android, abre el menú de Chrome y elige «Instalar aplicación» o «Añadir a pantalla de inicio». En iPhone, usa Compartir → Añadir a pantalla de inicio en Safari.</p>
  <p>Abre la app instalada, inicia sesión y guarda el viaje aquí. Incluye ruta, lugares, viajeros, notas, gastos y checklist. Los mapas y adjuntos necesitan internet.</p>
  <p>Usa un dispositivo privado. La copia se guarda localmente hasta cerrar sesión, vencer la sesión o borrarla. Actualízala después de cada cambio.</p>
  {#if saved}<p>Guardado el {new Date(saved).toLocaleString("es-CO")} · <a href="#/guardados">Ver copias</a></p>{/if}
  <button class="btn sm primary" disabled={busy} onclick={download}>{busy ? "Guardando…" : saved ? "Actualizar copia" : "Guardar sin conexión"}</button>
  <p role="status">{message}</p>
</details>

<style>
  details { padding: 1rem; margin-bottom: 1rem; font-size: .9rem; }
  summary { cursor: pointer; font-weight: 600; }
  p { margin: .7rem 0; }
  a { text-decoration: underline; }
</style>
