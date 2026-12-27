<script lang="ts">
  import AppShell from "$lib/components/ui/app-shell/AppShell.svelte";
  import PageHeader from "$lib/components/ui/page-header/PageHeader.svelte";
  import Card from "$lib/components/ui/card/Card.svelte";
  import { page } from "$app/state";
  import { Home, Wallet, Landmark, FileText, CircleUser } from "@lucide/svelte";
  import "$lib/showroom/demo-page.css";

  const here = page.url.pathname;
  const items = [
    { label: "Accueil", href: here, icon: Home },
    { label: "Budget", href: "#budget", icon: Wallet },
    { label: "Banque", href: "#banque", icon: Landmark, badge: 3 },
    { label: "Documents", href: "#documents", icon: FileText },
    { label: "Profil", href: "#profil", icon: CircleUser },
  ];
</script>

<svelte:head><title>AppShell — Layout — My Components</title></svelte:head>

<div class="page">
  <div class="page-header">
    <h1>AppShell</h1>
    <p>
      Le cadre d’une application : une seule liste de liens, affichée en <strong>sidebar</strong>
      quand le cadre fait au moins 1000 px de large, et en <strong>barre d’onglets en bas</strong>
      en dessous. Il garde le contenu hors de la barre d’état, de l’encoche et de la barre de gestes
      d’un téléphone (<code>env(safe-area-inset-*)</code>). Utilisez les boutons
      <strong>Mobile</strong> / <strong>Desktop</strong> pour voir les deux modes.
    </p>
  </div>

  <section class="variant">
    <h2>Application</h2>
    <div class="frame">
      <AppShell {items} fill={false}>
        {#snippet brand()}
          <span class="brand">MyApp</span>
        {/snippet}

        <PageHeader title="Accueil" />
        <div class="content">
          {#each Array.from({ length: 8 }, (_, i) => i + 1) as n (n)}
            <Card>Bloc de contenu {n}</Card>
          {/each}
        </div>
      </AppShell>
    </div>
  </section>
</div>

<style>
  /* The preview scrolls inside this frame, like a phone screen. */
  .frame {
    height: 560px;
    overflow: auto;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }

  .brand {
    display: block;
    padding: 12px 16px;
    font-size: 17px;
    font-weight: 700;
    color: var(--text-heading);
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
  }
</style>
