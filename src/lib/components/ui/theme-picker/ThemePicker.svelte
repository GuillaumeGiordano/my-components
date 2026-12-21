<!--
  ThemePicker — pick a palette and a style at runtime (palette × style).
  Needs `themeStudio.init({ palette, style })` on mount, with the ids imported in the global CSS;
  see src/lib/themes/studio.svelte.ts.
-->
<script lang="ts">
  import { PALETTES } from '$lib/themes/palettes.js';
  import { STYLES } from '$lib/themes/styles.js';
  import { themeStudio } from '$lib/themes/studio.svelte.js';
  import { Check } from '@lucide/svelte';
</script>

<div class="theme-picker">
  <p class="picker-label">Palette</p>
  <div class="grid">
    {#each PALETTES as p (p.id)}
      <button
        type="button"
        class={['tile', { active: themeStudio.palette?.id === p.id }]}
        onclick={() => themeStudio.setPalette(p.id)}
        title={p.description}
        aria-pressed={themeStudio.palette?.id === p.id}
      >
        <span class="swatch" aria-hidden="true">
          <span style="flex: 6; background: {p.main}"></span>
          <span style="flex: 3; background: {p.second}"></span>
          <span style="flex: 1; background: {p.accent}"></span>
        </span>
        <span class="tile-footer">
          <span class="tile-name">{p.label}</span>
          {#if themeStudio.palette?.id === p.id}<span class="tile-check"><Check size={10} strokeWidth={3} /></span>{/if}
        </span>
      </button>
    {/each}
  </div>

  <p class="picker-label">Style</p>
  <div class="grid">
    {#each STYLES as s (s.id)}
      <button
        type="button"
        class={['tile', { active: themeStudio.style?.id === s.id }]}
        onclick={() => themeStudio.setStyle(s.id)}
        title={s.description}
        aria-pressed={themeStudio.style?.id === s.id}
      >
        <span class="tile-footer">
          <span class="tile-name">{s.label}</span>
          {#if themeStudio.style?.id === s.id}<span class="tile-check"><Check size={10} strokeWidth={3} /></span>{/if}
        </span>
      </button>
    {/each}
  </div>
</div>

<style>
  .theme-picker {
    padding: 12px 12px 16px;
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }

  .picker-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--text-subtle);
    margin: 12px 0 8px 2px;

    &:first-child {
      margin-top: 0;
    }
  }

  /* 2-column grid inside the sidebar */
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .tile {
    display: flex;
    flex-direction: column;
    border: 1.5px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--bg-base);
    cursor: pointer;
    padding: 0;
    overflow: hidden;
    text-align: left;
    color: var(--text-base);
    font: inherit;
    transition:
      border-color var(--transition-fast),
      box-shadow var(--transition-fast);

    &:hover {
      border-color: var(--border-strong);
    }

    &.active {
      border-color: var(--primary);
      box-shadow: 0 0 0 1px var(--primary);
    }

    &:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }
  }

  /* 60-30-10 swatch of the palette */
  .swatch {
    display: flex;
    height: 18px;
  }

  .tile-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    padding: 5px 7px;
  }

  .tile-name {
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tile-check {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    border-radius: var(--radius-full);
    background: var(--primary);
    color: var(--primary-fg);
    flex-shrink: 0;
  }
</style>
