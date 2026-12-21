<script lang="ts">
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import { categories } from "$lib/showroom/catalog";
  import { theme } from "$lib/theme.svelte";
  import { themeStudio } from "$lib/themes/studio.svelte";
  import ThemeToggle from "$lib/components/ui/theme-toggle/ThemeToggle.svelte";
  import ThemePicker from "$lib/components/ui/theme-picker/ThemePicker.svelte";
  import LiquidGlassFilter from "$lib/components/ui/liquid-glass-filter/LiquidGlassFilter.svelte";
  import Toaster from "$lib/components/ui/toaster/Toaster.svelte";
  import Sidebar from "$lib/components/ui/sidebar/Sidebar.svelte";
  import SidebarItem from "$lib/components/ui/sidebar/SidebarItem.svelte";
  import LogoGG from "$lib/showroom/LogoGG.svelte";
  import ShowroomPreview from "$lib/showroom/ShowroomPreview.svelte";
  import {
    FileText,
    MousePointerClick,
    Layers,
    LayoutTemplate,
    BookOpen,
    Sparkles,
    Palette,
  } from "@lucide/svelte";

  let { children } = $props();

  // `?frame`: the page is rendered inside the mobile / tablet preview iframe.
  const framed = $derived(page.url.searchParams.has("frame"));

  onMount(() => {
    theme.init();
    themeStudio.init();

    // Another document of the showroom (the preview iframe or its parent page) changed the mode
    // or the look: localStorage is shared, so re-read it.
    function sync(e: StorageEvent) {
      if (e.key === "theme") theme.init();
      if (e.key === "theme-studio") themeStudio.init();
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  });

  const categoryIcons: Record<string, any> = {
    forms: FileText,
    buttons: MousePointerClick,
    ui: Layers,
    layout: LayoutTemplate,
    sections: BookOpen,
    backgrounds: Sparkles,
    themes: Palette,
  };

  const navItems = $derived(
    categories.map((cat) => {
      const base = cat.baseSlug ?? cat.slug;
      return {
        slug: cat.slug,
        label: cat.label,
        icon: categoryIcons[cat.slug] ?? Layers,
        badge: cat.components.length,
        active: page.url.pathname.startsWith(`/showroom/${base}`),
        children: cat.components.map((comp) => ({
          label: comp.label,
          href: `/showroom/${base}/${comp.slug}`,
          active: page.url.pathname === `/showroom/${base}/${comp.slug}`,
        })),
      };
    }),
  );
</script>

{#if framed}
  {@render children()}
{:else}
  <div class="app">
    <Sidebar
      fill
      collapsible={false}
      shortkey={false}
      groups={[{ label: "", items: navItems }]}
    >
      {#snippet header()}
        <div class="sb-header">
          <LogoGG />
          <ThemeToggle />
        </div>
      {/snippet}

      <!-- Appended after the nav groups (just below "Backgrounds") -->
      <SidebarItem icon={Palette} label="Identité visuelle">
        {#snippet content()}
          <ThemePicker />
        {/snippet}
      </SidebarItem>
    </Sidebar>

    <main class="content">
      <ShowroomPreview>
        {@render children()}
      </ShowroomPreview>
    </main>
  </div>
{/if}

<Toaster />
<LiquidGlassFilter />

<style>
  .app {
    display: flex;
    min-height: 100vh;
    background: var(--bg-base);
  }

  /* Header/footer content rendered inside the Sidebar snippets */
  .sb-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
  }

  .content {
    flex: 1;
    overflow-x: clip;
    margin: 0 auto;
  }
</style>
