<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import { page } from "$app/state";
  import { Smartphone, Tablet, Monitor } from "@lucide/svelte";
  import Button from "$lib/components/ui/button/Button.svelte";
  import Select from "$lib/components/ui/select/Select.svelte";
  import { PALETTES } from "$lib/themes/palettes";
  import { STYLES } from "$lib/themes/styles";
  import { themeStudio } from "$lib/themes/studio.svelte";

  type Viewport = "mobile" | "tablet" | "desktop";

  // Mobile and tablet render the page in an iframe of that width: media queries, container
  // queries and `position: fixed` then behave as on a real device.
  const VIEWPORTS: { id: Viewport; label: string; width?: number; icon: Component }[] = [
    { id: "mobile", label: "Mobile", width: 375, icon: Smartphone },
    { id: "tablet", label: "Tablette", width: 768, icon: Tablet },
    { id: "desktop", label: "Desktop", icon: Monitor },
  ];

  const paletteOptions = PALETTES.map((p) => ({ value: p.id, label: p.label }));
  const styleOptions = STYLES.map((s) => ({ value: s.id, label: s.label }));

  let { children }: { children: Snippet } = $props();

  // Lives in the showroom layout, so the chosen viewport survives page changes.
  let viewport = $state<Viewport>("desktop");
  const frameWidth = $derived(VIEWPORTS.find((v) => v.id === viewport)?.width);
  // `?frame` makes the layout render the page alone, without sidebar nor toolbar.
  const frameSrc = $derived(`${page.url.pathname}?frame`);
</script>

<div class="toolbar">
  <div class="viewports" role="group" aria-label="Largeur d'aperçu">
    {#each VIEWPORTS as v (v.id)}
      <Button
        size="sm"
        variant={viewport === v.id ? "secondary" : "ghost"}
        icon={v.icon}
        aria-pressed={viewport === v.id}
        onclick={() => (viewport = v.id)}
      >
        {v.label}
        {#if v.width}<span class="width-hint">{v.width}px</span>{/if}
      </Button>
    {/each}
  </div>

  <div class="looks">
    <label for="preview-palette">Palette</label>
    <Select
      id="preview-palette"
      placeholder=""
      options={paletteOptions}
      bind:value={
        () => themeStudio.palette?.id ?? "ocean", (id) => themeStudio.setPalette(id)
      }
    />
    <label for="preview-style">Style</label>
    <Select
      id="preview-style"
      placeholder=""
      options={styleOptions}
      bind:value={
        () => themeStudio.style?.id ?? "default", (id) => themeStudio.setStyle(id)
      }
    />
  </div>
</div>

{#if frameWidth}
  <div class="stage">
    <iframe
      src={frameSrc}
      title="Aperçu {viewport}"
      style:width="{frameWidth}px"
    ></iframe>
  </div>
{:else}
  {@render children()}
{/if}

<style>
  .toolbar {
    position: sticky;
    top: 0;
    z-index: 50;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
    min-height: 56px;
    padding: 8px 16px;
    box-sizing: border-box;
    background: var(--bg-subtle);
    border-bottom: 1px solid var(--border);
  }

  .viewports,
  .looks {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .looks {
    gap: 8px;
  }

  .looks label {
    font-size: 13px;
    color: var(--text-muted);
  }

  .looks label:not(:first-child) {
    margin-left: 8px;
  }

  .width-hint {
    font-size: 11px;
    color: var(--text-subtle);
    font-family: var(--font-mono);
  }

  .stage {
    display: flex;
    justify-content: center;
    padding: 24px;
    background: var(--bg-muted);
  }

  iframe {
    /* The border must not eat into the device width */
    box-sizing: content-box;
    max-width: 100%;
    /* Viewport minus the toolbar (56px) and the stage padding (2 × 24px) */
    height: calc(100dvh - 104px);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: var(--bg-base);
    box-shadow: var(--shadow-md);
  }
</style>
