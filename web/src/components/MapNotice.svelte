<script lang="ts">
  let { reason, retry }: { reason: string; retry: () => void } = $props();
</script>

<div role="status" class="glass">
  <span><strong>Mapa no disponible</strong><br />{reason}</span>
  <span class="actions">
    <button class="btn sm" onclick={retry}>Reintentar</button>
    <button class="btn sm" onclick={() => location.reload()}>Recargar app</button>
  </span>
</div>

<style>
  .actions { display: flex; flex-wrap: wrap; gap: .5rem; }
  div {
    position: relative;
    z-index: 3;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .5rem;
    padding: .625rem .875rem;
    margin-bottom: .75rem;
    font-size: .875rem;
    border-radius: var(--r);
    pointer-events: auto;
  }
</style>
