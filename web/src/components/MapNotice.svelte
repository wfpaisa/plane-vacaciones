<script lang="ts">
  let { retry }: { retry: () => void } = $props();
</script>

<div role="status" class="glass">
  Mapa no disponible
  <button class="btn sm" onclick={retry}>Reintentar</button>
</div>

<style>
  div {
    position: relative;
    z-index: 3;
    display: flex;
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
