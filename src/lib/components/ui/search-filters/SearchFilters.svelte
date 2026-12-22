<script lang="ts">
  import type { Snippet } from "svelte";
  import { SlidersHorizontal, Search, X, ChevronDown } from "@lucide/svelte";
  const browser = typeof window !== "undefined";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";

  // Params ignorés dans le comptage des filtres actifs
  const PAGINATION_PARAMS = new Set(["page", "perPage"]);

  let {
    children,
    onSearch,
    onReset,
    loading = false,
    collapsible = false,
    columns = 3,
    title = "Filtres",
    urlDriven = false,
    expanded = $bindable(false),
    drawer = false,
  }: {
    children: Snippet;
    onSearch?: (values: Record<string, string | string[]>) => void;
    onReset?: () => void;
    loading?: boolean;
    collapsible?: boolean;
    columns?: number;
    title?: string;
    /** Encode les filtres dans l'URL et remet page=1 à chaque recherche */
    urlDriven?: boolean;
    expanded?: boolean;
    /** Les champs s'ouvrent dans un volet latéral à droite (plein écran sur mobile) au lieu de se
     *  déplier sous la barre — `collapsible` / `expanded` sont alors ignorés. */
    drawer?: boolean;
  } = $props();

  let formEl: HTMLFormElement | null = $state(null);
  let dialogEl: HTMLDialogElement | null = $state(null);

  function openDrawer() {
    dialogEl?.showModal();
  }

  function closeDrawer() {
    dialogEl?.close();
  }
  let activeCount = $state(0);

  // ── Mode URL : pré-remplir les champs + compter les filtres actifs ────
  $effect(() => {
    if (!urlDriven || !browser || !formEl) return;

    // page crée la dépendance réactive — se re-déclenche à chaque changement d'URL
    const params = page.url.searchParams;

    for (const el of Array.from(formEl.elements)) {
      const input = el as HTMLInputElement | HTMLSelectElement;
      if (!input.name || PAGINATION_PARAMS.has(input.name)) continue;
      const val = params.get(input.name);
      if (val !== null) input.value = val;
    }

    activeCount = [...params.entries()].filter(
      ([k, v]) => !PAGINATION_PARAMS.has(k) && v !== "",
    ).length;
  });

  function collect(): Record<string, string | string[]> {
    if (!formEl) return {};
    const fd = new FormData(formEl);
    const result: Record<string, string | string[]> = {};
    for (const key of new Set(fd.keys())) {
      const vals = fd.getAll(key) as string[];
      result[key] = vals.length === 1 ? vals[0] : vals;
    }
    return result;
  }

  function countActive(values: Record<string, string | string[]>): number {
    return Object.values(values).filter((v) =>
      Array.isArray(v) ? v.length > 0 : v !== "",
    ).length;
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    const values = collect();
    activeCount = countActive(values);

    if (urlDriven) {
      // Construire les nouveaux params en partant des params actuels (préserve perPage)
      const params = new URLSearchParams(page.url.search);
      for (const [key, val] of Object.entries(values)) {
        if (Array.isArray(val)) {
          params.delete(key);
          val.forEach((v) => {
            if (v) params.append(key, v);
          });
        } else {
          if (val) params.set(key, val);
          else params.delete(key);
        }
      }
      params.set("page", "1"); // reset pagination
      closeDrawer();
      await goto(`?${params.toString()}`);
      onSearch?.(values); // callback optionnel (analytics, etc.)
    } else {
      closeDrawer();
      onSearch?.(values);
    }
  }

  async function handleReset() {
    formEl?.reset();
    activeCount = 0;
    closeDrawer();

    if (urlDriven) {
      // Garder uniquement perPage, effacer les filtres, revenir page 1
      const params = new URLSearchParams();
      const perPage = page.url.searchParams.get("perPage");
      if (perPage) params.set("perPage", perPage);
      params.set("page", "1");
      await goto(`?${params.toString()}`);
      onReset?.();
    } else {
      onReset?.();
    }
  }
</script>

{#snippet badge()}
  {#if activeCount > 0}
    <span class="sf-badge">{activeCount}</span>
  {/if}
{/snippet}

{#snippet quickReset()}
  {#if activeCount > 0}
    <!-- Quick reset visible même quand réduit -->
    <button
      type="button"
      class="sf-btn-ghost"
      onclick={handleReset}
      disabled={loading}
      aria-label="Réinitialiser les filtres"
    >
      <X size={13} />
      Réinitialiser
    </button>
  {/if}
{/snippet}

<!-- Champs + boutons : restent dans le DOM (valeurs préservées), dépliés ou dans le volet. -->
{#snippet body(fieldColumns: number)}
  <!-- Grille de champs configurable -->
  <div class="sf-fields" style="--cols:{fieldColumns}">
    {@render children()}
  </div>

  <!-- Footer avec boutons -->
  <div class="sf-footer">
    {#if activeCount === 0 || drawer}
      <button type="button" class="sf-btn-ghost" onclick={handleReset} disabled={loading}>
        <X size={13} />
        Réinitialiser
      </button>
    {/if}

    <button type="submit" class="sf-btn-primary" disabled={loading} aria-busy={loading}>
      {#if loading}
        <span class="sf-spinner" aria-hidden="true"></span>
      {:else}
        <Search size={14} />
      {/if}
      Filtrer
    </button>
  </div>
{/snippet}

{#if drawer}
  <!-- ── Mode volet : la barre ouvre les champs dans un panneau à droite ── -->
  <div class="sf">
    <div class="sf-header sf-header--bar">
      <button type="button" class="sf-open" onclick={openDrawer} aria-haspopup="dialog">
        <SlidersHorizontal size={15} />
        {title}
        {@render badge()}
      </button>
      <div class="sf-header-actions">
        {@render quickReset()}
      </div>
    </div>
  </div>

  <dialog
    class="sf-dialog"
    bind:this={dialogEl}
    aria-label={title}
    onclick={(e) => {
      // Un clic sur le fond (hors du panneau) ferme le volet.
      if (e.target === e.currentTarget) closeDrawer();
    }}
  >
    <form class="sf-panel" bind:this={formEl} onsubmit={handleSubmit} novalidate>
      <div class="sf-header">
        <span class="sf-title">
          <SlidersHorizontal size={15} />
          {title}
          {@render badge()}
        </span>
        <button type="button" class="sf-toggle" onclick={closeDrawer} aria-label="Fermer les filtres">
          <X size={15} />
        </button>
      </div>
      <div class="sf-panel-body">
        {@render body(1)}
      </div>
    </form>
  </dialog>
{:else}
  <div class="sf">
    <form bind:this={formEl} onsubmit={handleSubmit} novalidate>
      <!-- ── Header ─────────────────────────────────────────────────────── -->
      <div class="sf-header">
        <span class="sf-title">
          <SlidersHorizontal size={15} />
          {title}
          {@render badge()}
        </span>

        <div class="sf-header-actions">
          {@render quickReset()}

          {#if collapsible}
            <button
              type="button"
              class="sf-toggle"
              class:sf-toggle--open={expanded}
              onclick={() => (expanded = !expanded)}
              aria-expanded={expanded}
              aria-label={expanded ? "Réduire les filtres" : "Afficher les filtres"}
            >
              <ChevronDown size={15} />
            </button>
          {/if}
        </div>
      </div>

      <div class="sf-body" class:sf-body--collapsed={!expanded}>
        <div class="sf-body-inner">
          {@render body(columns)}
        </div>
      </div>
    </form>
  </div>
{/if}

<style>
  /* ── Wrapper ── */
  .sf {
    background: var(--bg-base);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
  }

  /* ── Header ── */
  .sf-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-subtle);
    gap: 12px;
    min-height: 48px;
  }

  .sf-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-heading);
    font-family: var(--font-sans);
  }

  /* Badge filtre actifs */
  .sf-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: var(--radius-full);
    background: var(--primary);
    color: var(--primary-fg);
    font-size: 11px;
    font-weight: 700;
    line-height: 1;
  }

  .sf-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  /* Bouton collapse (chevron) */
  .sf-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: var(--bg-base);
    color: var(--text-muted);
    cursor: pointer;
    transition:
      background var(--transition-fast),
      color var(--transition-fast),
      transform var(--transition-base);

    &:hover {
      background: var(--bg-hover);
      color: var(--text-base);
    }
  }

  .sf-toggle--open {
    transform: rotate(180deg);
  }

  /* ── Corps (champs) — collapse via grid-template-rows ── */
  .sf-body {
    display: grid;
    grid-template-rows: 1fr;
    transition: grid-template-rows 220ms ease;
  }

  .sf-body--collapsed {
    grid-template-rows: 0fr;
  }

  .sf-body-inner {
    overflow: hidden;
  }

  /* ── Grille de champs ── */
  .sf-fields {
    display: grid;
    grid-template-columns: repeat(var(--cols, 3), 1fr);
    gap: 16px;
    padding: 16px;
  }

  /* ── Footer ── */
  .sf-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 16px;
    border-top: 1px solid var(--border);
    background: var(--bg-subtle);
  }

  /* ── Bouton ghost (Réinitialiser) ── */
  .sf-btn-ghost {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text-muted);
    font-size: 13px;
    font-weight: 500;
    font-family: var(--font-sans);
    cursor: pointer;
    transition:
      background var(--transition-fast),
      color var(--transition-fast),
      border-color var(--transition-fast);

    &:hover:not(:disabled) {
      background: var(--bg-hover);
      color: var(--text-base);
      border-color: var(--border-strong);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  /* ── Bouton primary (Filtrer) ── */
  .sf-btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 16px;
    border-radius: var(--radius-md);
    border: none;
    background: var(--primary);
    color: var(--primary-fg);
    font-size: 13px;
    font-weight: 600;
    font-family: var(--font-sans);
    cursor: pointer;
    transition:
      background var(--transition-fast),
      transform var(--transition-fast),
      box-shadow var(--transition-fast);

    &:hover:not(:disabled) {
      background: var(--primary-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px color-mix(in srgb, var(--primary) 35%, transparent);
    }

    &:active:not(:disabled) {
      transform: translateY(0);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  /* ── Spinner ── */
  .sf-spinner {
    display: inline-block;
    width: 14px;
    height: 14px;
    border: 2px solid color-mix(in srgb, var(--primary-fg) 35%, transparent);
    border-top-color: var(--primary-fg);
    border-radius: 50%;
    animation: sf-spin 0.7s linear infinite;
  }

  @keyframes sf-spin {
    to {
      transform: rotate(360deg);
    }
  }

  /* ── Mode volet ── */
  .sf-header--bar {
    border-bottom: none;
  }

  /* Toute la barre ouvre le volet. */
  .sf-open {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 8px;
    padding: 0;
    border: none;
    background: none;
    font-size: 13px;
    font-weight: 600;
    font-family: var(--font-sans);
    color: var(--text-heading);
    text-align: left;
    cursor: pointer;
  }

  .sf-dialog {
    margin: 0 0 0 auto;
    padding: 0;
    width: min(420px, 100dvw);
    max-width: 100dvw;
    height: 100dvh;
    max-height: 100dvh;
    border: none;
    border-left: 1px solid var(--border);
    background: var(--bg-base);
    color: var(--text-base);
    box-shadow: var(--shadow-lg);
  }

  .sf-dialog[open] {
    animation: sf-drawer-in 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .sf-dialog::backdrop {
    background: rgb(0 0 0 / 0.45);
  }

  .sf-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  /* Les champs défilent, les boutons restent en bas du volet. */
  .sf-panel-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  .sf-panel-body .sf-fields {
    flex: 1;
    align-content: start;
    overflow-y: auto;
  }

  @keyframes sf-drawer-in {
    from {
      transform: translateX(100%);
    }
    to {
      transform: none;
    }
  }

  /* ── Responsive — 1 colonne sur mobile ── */
  @media (max-width: 640px) {
    .sf-fields {
      grid-template-columns: 1fr !important;
    }
  }

  @container (max-width: 640px) {
    .sf-fields {
      grid-template-columns: 1fr !important;
    }
  }
</style>
