<!--
  Una tarjeta centrada sobre el resto, con el fondo oscurecido. Se cierra con
  la equis, con escape o con un clic fuera. Adaptada del `PanelModal` de Planer.
-->
<script lang="ts">
  import type { Snippet } from "svelte";

  import ToastLayer from "./ToastLayer.svelte";
  import Icon from "./Icon.svelte";

  let {
    open,
    onClose,
    title,
    eyebrow,
    width = "34rem",
    children,
    footer,
  }: {
    open: boolean;
    onClose: () => void;
    title: string;
    eyebrow?: string;
    width?: string;
    children: Snippet;
    footer?: Snippet;
  } = $props();

  function present(dialog: HTMLDialogElement) {
    const trigger = document.activeElement;
    dialog.showModal();
    const field = dialog.querySelector<HTMLElement>("[autofocus]") ??
      dialog.querySelector<HTMLElement>("input:not([type=hidden], [disabled], [type=file], .sr-only), textarea, select");
    field?.focus({ preventScroll: true });
    return {
      destroy() {
        dialog.close();
        if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
      },
    };
  }
</script>

{#if open}
  <dialog use:present class="layer" aria-label={title} oncancel={(event) => { event.preventDefault(); onClose(); }}>
    <ToastLayer />
    <button type="button" class="backdrop" tabindex="-1" aria-label="Cerrar" onclick={onClose}></button>
    <div class="sheet" style="max-width: {width}">
      <header>
        <div>
          {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
          <h2>{title}</h2>
        </div>
        <button type="button" class="btn ghost icon sm round" aria-label="Cerrar" onclick={onClose}>
          <Icon name="cancel-01" />
        </button>
      </header>
      <div class="body">
        {@render children()}
      </div>
      {#if footer}
        <footer>{@render footer()}</footer>
      {/if}
    </div>
  </dialog>
{/if}

<style>
  :global(body:has(dialog[open])) { overflow: hidden; }
  .layer::backdrop { background: transparent; }
  .layer {
    background: transparent;
    pointer-events: auto;
    border: 0;
    color: inherit;
    margin: 0;
    width: 100%;
    max-width: none;
    height: 100dvh;
    max-height: none;
    grid-template-columns: minmax(0, 1fr);
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
    padding: 1rem;
  }

  .backdrop {
    position: absolute;
    inset: 0;
    border: 0;
    background: oklch(0.2 0.01 100 / 0.25);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    cursor: default;
    animation: fade 0.2s ease both;
  }

  .sheet {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: calc(100dvh - 2rem);
    background: var(--glass-strong);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    border: 1px solid var(--glass-line);
    border-radius: var(--r-xl);
    box-shadow: var(--shadow-lg);
    animation: pop 0.32s var(--ease) both;
  }

  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.25rem 1.25rem 0.5rem 1.5rem;

    & h2 {
      font-size: 1.5rem;
      font-weight: 450;
    }
  }

  .body {
    padding: 0.75rem 1.5rem 1.25rem;
    overflow: auto;
  }

  footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
    padding: 0.875rem 1.5rem;
    border-top: 1px solid var(--line);
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(14px) scale(0.98);
    }
  }
</style>
