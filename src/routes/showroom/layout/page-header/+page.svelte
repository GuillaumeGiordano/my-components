<script lang="ts">
  import PageHeader from "$lib/components/ui/page-header/PageHeader.svelte";
  import Button from "$lib/components/ui/button/Button.svelte";
  import { Plus, Search } from "@lucide/svelte";
  import "$lib/showroom/demo-page.css";
</script>

<svelte:head><title>PageHeader — Layout — My Components</title></svelte:head>

<div class="page">
  <div class="page-header">
    <h1>PageHeader</h1>
    <p>
      En-tête d’un écran d’application : titre, bouton retour (un lien, ou <code>back</code> pour
      revenir dans l’historique) et actions à droite. Collant par défaut, il se place sous la barre
      d’état d’un téléphone.
    </p>
  </div>

  <section class="variant">
    <h2>Titre seul</h2>
    <div class="frame"><PageHeader title="Accueil" sticky={false} /></div>
  </section>

  <section class="variant">
    <h2>Retour vers une page</h2>
    <div class="frame"><PageHeader title="Mon profil" back="/showroom" sticky={false} /></div>
  </section>

  <section class="variant">
    <h2>Retour et actions</h2>
    <div class="frame">
      <PageHeader title="Dépenses de l’année 2026 — immeuble du 12 rue des Lilas" back sticky={false}>
        {#snippet actions()}
          <Button variant="ghost" icon={Search} aria-label="Rechercher" />
          <Button icon={Plus}>Ajouter</Button>
        {/snippet}
      </PageHeader>
    </div>
  </section>
</div>

<style>
  .frame {
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
  }
</style>
