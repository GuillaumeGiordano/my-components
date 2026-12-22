<script lang="ts">
  import ButtonAction from "$lib/components/ui/button-action/ButtonAction.svelte";
  import ButtonActionItem from "$lib/components/ui/button-action/ButtonActionItem.svelte";
  import Avatar from "$lib/components/ui/avatar/Avatar.svelte";
  import { Edit, Trash2, Copy, Download, Share2, MoreHorizontal, ChevronsUpDown, LogOut } from "@lucide/svelte";
  import "$lib/showroom/demo-page.css";
</script>

<svelte:head><title>ButtonAction — UI — My Components</title></svelte:head>

<div class="page">
  <div class="page-header">
    <h1>ButtonAction</h1>
    <p>
      Bouton déclencheur ouvrant un menu contextuel via le <code>Popover API</code>.
      Fermeture automatique au clic extérieur et à l'ESC, repositionnement intelligent si
      le menu déborde du viewport.
    </p>
  </div>

  <!-- DEFAULT -->
  <section class="variant">
    <h2>Default</h2>
    <div class="demo-row">
      <ButtonAction label="Actions">
        {#snippet items(close)}
          <ButtonActionItem label="Modifier" icon={Edit} onclick={close} />
          <ButtonActionItem label="Dupliquer" icon={Copy} onclick={close} />
          <ButtonActionItem label="Télécharger" icon={Download} onclick={close} />
          <ButtonActionItem
            label="Supprimer"
            icon={Trash2}
            variant="danger"
            onclick={close}
          />
        {/snippet}
      </ButtonAction>
    </div>
  </section>

  <!-- CUSTOM TRIGGER -->
  <section class="variant">
    <h2>Déclencheur personnalisé</h2>
    <p>Le snippet <code>trigger(open)</code> remplace le libellé : ici un menu de compte avec avatar.</p>
    <div class="demo-row">
      <ButtonAction label="Mon compte" variant="ghost">
        {#snippet trigger()}
          <Avatar name="Jeanne Dupont" size="sm" />
          <span style="display:flex;flex-direction:column;align-items:flex-start;line-height:1.2">
            <strong>Jeanne Dupont</strong>
            <small>jeanne@example.com</small>
          </span>
          <ChevronsUpDown size={15} />
        {/snippet}
        {#snippet items(close)}
          <ButtonActionItem label="Modifier le profil" icon={Edit} onclick={close} />
          <ButtonActionItem label="Déconnexion" icon={LogOut} variant="danger" onclick={close} />
        {/snippet}
      </ButtonAction>
    </div>
  </section>

  <!-- VARIANTS -->
  <section class="variant">
    <h2>Variantes</h2>
    <div class="demo-row">
      <ButtonAction label="Primary" variant="primary">
        {#snippet items(close)}
          <ButtonActionItem label="Partager" icon={Share2} onclick={close} />
          <ButtonActionItem
            label="Supprimer"
            icon={Trash2}
            variant="danger"
            onclick={close}
          />
        {/snippet}
      </ButtonAction>

      <ButtonAction label="Outline" variant="outline">
        {#snippet items(close)}
          <ButtonActionItem label="Modifier" icon={Edit} onclick={close} />
          <ButtonActionItem
            label="Supprimer"
            icon={Trash2}
            variant="danger"
            onclick={close}
          />
        {/snippet}
      </ButtonAction>

      <ButtonAction label="Ghost" variant="ghost">
        {#snippet items(close)}
          <ButtonActionItem label="Modifier" icon={Edit} onclick={close} />
          <ButtonActionItem
            label="Supprimer"
            icon={Trash2}
            variant="danger"
            onclick={close}
          />
        {/snippet}
      </ButtonAction>

      <ButtonAction label="" variant="ghost" icon={MoreHorizontal}>
        {#snippet items(close)}
          <ButtonActionItem label="Modifier" icon={Edit} onclick={close} />
          <ButtonActionItem label="Dupliquer" icon={Copy} onclick={close} />
          <ButtonActionItem
            label="Supprimer"
            icon={Trash2}
            variant="danger"
            onclick={close}
          />
        {/snippet}
      </ButtonAction>
    </div>
  </section>

  <!-- DISABLED ITEM -->
  <section class="variant">
    <h2>Item désactivé</h2>
    <div class="demo-row">
      <ButtonAction label="Actions">
        {#snippet items(close)}
          <ButtonActionItem label="Modifier" icon={Edit} onclick={close} />
          <ButtonActionItem
            label="Télécharger"
            icon={Download}
            disabled
            onclick={close}
          />
          <ButtonActionItem
            label="Supprimer"
            icon={Trash2}
            variant="danger"
            onclick={close}
          />
        {/snippet}
      </ButtonAction>
    </div>
  </section>
</div>

<style>
  .demo-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 32px;
    flex-wrap: wrap;
  }
</style>
