<script lang="ts" module>
  import type { Component } from "svelte";

  export type AppShellItem = {
    label: string;
    href: string;
    icon: Component;
    badge?: number | string;
  };
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { page } from "$app/state";
  import Sidebar from "$lib/components/ui/sidebar/Sidebar.svelte";
  import NavbarMobile from "$lib/components/ui/navbar-mobile/NavbarMobile.svelte";
  import { isActivePath } from "$lib/utils/active-path.js";

  let {
    items,
    groupLabel = "",
    fill = true,
    brand,
    sidebarFooter,
    children,
  }: {
    /** One list for both navigations: the sidebar (wide) and the bottom tab bar (narrow). */
    items: AppShellItem[];
    /** Optional heading above the sidebar links. */
    groupLabel?: string;
    /** Take the whole screen (an app). False = fit its parent (a preview). */
    fill?: boolean;
    /** Top of the sidebar: logo, app name. */
    brand?: Snippet;
    /** Bottom of the sidebar: user, theme toggle… */
    sidebarFooter?: Snippet;
    children: Snippet;
  } = $props();

  const groups = $derived([
    {
      label: groupLabel,
      items: items.map((item) => ({
        ...item,
        active: isActivePath(page.url.pathname, item.href),
      })),
    },
  ]);
</script>

<div class="app-shell" class:fill>
  <div class="status-bar" aria-hidden="true"></div>

  <div class="shell-body">
    <div class="shell-sidebar">
      <Sidebar {groups} {fill} collapsible={false} header={brand} footer={sidebarFooter} />
    </div>

    <main class="shell-main">
      {@render children()}
    </main>
  </div>

  <div class="shell-tabbar">
    <NavbarMobile {items} fixed={false} />
  </div>
</div>

<style>
  /* The switch follows the shell's own width (container query), so it also works in a preview. */
  .app-shell {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    min-height: 100%;
    background: var(--bg-base);
  }

  .app-shell.fill {
    min-height: 100dvh;
  }

  /* Narrow screens draw under the status bar: this strip keeps that area opaque while scrolling. */
  .status-bar {
    position: sticky;
    top: 0;
    z-index: 101;
    flex-shrink: 0;
    height: env(safe-area-inset-top);
    background: var(--bg-base);
  }

  .shell-body {
    flex: 1;
    display: flex;
    min-height: 0;
  }

  .shell-sidebar {
    display: none;
  }

  .shell-main {
    flex: 1;
    min-width: 0;
    padding-left: env(safe-area-inset-left);
    padding-right: env(safe-area-inset-right);
  }

  /* In the flow (not fixed): it stays at the bottom of the screen and never hides the content. */
  .shell-tabbar {
    position: sticky;
    bottom: 0;
    z-index: 100;
  }

  @container (min-width: 1000px) {
    .status-bar,
    .shell-tabbar {
      display: none;
    }

    .shell-sidebar {
      display: block;
    }

    .shell-main {
      padding-top: env(safe-area-inset-top);
      padding-left: 0;
    }
  }
</style>
