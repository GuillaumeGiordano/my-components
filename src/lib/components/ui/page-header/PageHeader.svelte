<script lang="ts">
  import type { Snippet } from "svelte";
  import { ChevronLeft } from "@lucide/svelte";
  import Button from "$lib/components/ui/button/Button.svelte";

  let {
    title,
    back,
    backLabel = "Retour",
    sticky = true,
    actions,
  }: {
    title: string;
    /** Back button: a link (`"/copros"`), or `true` to go back in the history. */
    back?: string | boolean;
    backLabel?: string;
    /** Stays at the top while the page scrolls, under the status bar of a phone. */
    sticky?: boolean;
    /** Buttons on the right. */
    actions?: Snippet;
  } = $props();
</script>

<header class="page-header" class:sticky>
  {#if typeof back === "string"}
    <Button variant="ghost" icon={ChevronLeft} href={back} aria-label={backLabel} />
  {:else if back}
    <Button variant="ghost" icon={ChevronLeft} onclick={() => history.back()} aria-label={backLabel} />
  {/if}

  <h1 class="title">{title}</h1>

  {#if actions}
    <div class="actions">
      {@render actions()}
    </div>
  {/if}
</header>

<style>
  .page-header {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 56px;
    padding: 0 16px;
    background: var(--bg-base);
    border-bottom: 1px solid var(--border);
    transition:
      background var(--transition-base),
      border-color var(--transition-base);
  }

  .page-header.sticky {
    position: sticky;
    /* Below the status bar of an edge-to-edge app (0 in a browser) */
    top: env(safe-area-inset-top);
    z-index: 90;
  }

  .title {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: 17px;
    font-weight: 600;
    color: var(--text-heading);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }
</style>
