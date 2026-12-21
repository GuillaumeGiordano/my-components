<script lang="ts">
	import type { Component } from 'svelte';
	import { Grid, GridItem, type Responsive } from '$lib/components/ui/grid/index.js';
	import Card from '$lib/components/ui/card/Card.svelte';

	type Tile = {
		title: string;
		description: string;
		icon?: Component;
		/** Columns taken by the tile (on a 4-column grid). */
		span?: number | Responsive<number>;
		/** Rows taken by the tile. */
		rows?: number | Responsive<number>;
		/** Accent tile: primary background. */
		accent?: boolean;
	};

	let {
		id,
		title,
		description,
		tiles
	}: { id?: string; title?: string; description?: string; tiles: Tile[] } = $props();
</script>

<section {id} class="bento">
	{#if title || description}
		<header class="bento-header">
			{#if title}<h2>{title}</h2>{/if}
			{#if description}<p>{description}</p>{/if}
		</header>
	{/if}

	<Grid cols={{ base: 1, md: 2, lg: 4 }} gap="16px" rowHeight="170px">
		{#each tiles as tile (tile.title)}
			<GridItem span={tile.span ?? 1} rows={tile.rows ?? 1}>
				<Card class="tile {tile.accent ? 'accent' : ''}">
					{#if tile.icon}
						<span class="tile-icon"><tile.icon size={22} /></span>
					{/if}
					<h3>{tile.title}</h3>
					<p>{tile.description}</p>
				</Card>
			</GridItem>
		{/each}
	</Grid>
</section>

<style>
	.bento {
		padding: 64px 24px;
		width: 100%;
		max-width: 1200px;
		margin: 0 auto;
		box-sizing: border-box;
	}

	.bento-header {
		text-align: center;
		margin-bottom: 40px;

		h2 {
			margin: 0 0 12px;
			font-size: clamp(1.75rem, 3vw, 2.5rem);
			color: var(--text-heading);
		}

		p {
			margin: 0 auto;
			max-width: 640px;
			color: var(--text-muted);
		}
	}

	.bento :global(.card.tile) {
		height: 100%;
	}

	.bento :global(.card.tile .card-body) {
		display: flex;
		flex-direction: column;
		gap: 8px;
		height: 100%;
	}

	.bento :global(.card.tile.accent) {
		background: var(--primary);
		border-color: transparent;
		color: var(--primary-fg);
	}

	.tile-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border-radius: var(--radius-md);
		background: var(--primary-subtle);
		color: var(--primary-subtle-fg);
		margin-bottom: auto;
	}

	h3 {
		margin: 0;
		font-size: 1.05rem;
		color: var(--text-heading);
	}

	.bento :global(.card.tile.accent h3) {
		color: inherit;
	}

	p {
		margin: 0;
		font-size: 0.9rem;
		opacity: 0.8;
	}
</style>
