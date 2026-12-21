<script lang="ts">
	import '$lib/showroom/demo-page.css';
	import Button from '$lib/components/ui/button/Button.svelte';
	import Badge from '$lib/components/ui/badge/Badge.svelte';
	import Card from '$lib/components/ui/card/Card.svelte';
	import Input from '$lib/components/ui/input/Input.svelte';
	import Select from '$lib/components/ui/select/Select.svelte';
	import LiquidGlassFilter from '$lib/components/ui/liquid-glass-filter/LiquidGlassFilter.svelte';
	import { onMount } from 'svelte';
	import { PALETTES, derivePalette } from '$lib/themes/palettes';
	import { STYLES, TEXTURES, sceneryCss, styleTokens } from '$lib/themes/styles';

	const MODES = ['light', 'dark'] as const;
	const paletteOptions = PALETTES.map((p) => ({ value: p.id, label: p.label }));

	let paletteId = $state('ocean');
	// Set by LiquidGlassFilter (mounted before this page) when the browser can refract.
	let refraction = $state(false);
	onMount(() => (refraction = document.documentElement.hasAttribute('data-liquid-glass')));
	const palette = $derived(PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]);

	// Palette + style tokens as inline custom properties: each preview themes its own subtree only.
	function previewStyle(style: (typeof STYLES)[number], mode: (typeof MODES)[number]): string {
		const tokens: Record<string, string> = {
			...derivePalette(palette, mode),
			...styleTokens(style, mode),
			...(refraction ? style.enhanced : {})
		};
		if (style.typography) {
			tokens['--heading-weight'] = style.typography.weight;
			tokens['--heading-tracking'] = style.typography.tracking;
			tokens['--leading-base'] = style.typography.leading;
		}
		const decls = Object.entries(tokens).map(([k, v]) => `${k}: ${v}`);
		if (style.texture) decls.push(TEXTURES[style.texture].replace(/;$/, ''));
		if (style.scenery) decls.push(`background-image: ${sceneryCss(style.scenery)}`);
		return decls.join('; ');
	}
</script>

<svelte:head><title>Styles — Thèmes — My Components</title></svelte:head>

<LiquidGlassFilter />

<div class="page">
	<div class="page-header">
		<h1>Styles</h1>
		<p>
			Un style donne la matière et la personnalité de l'interface : rayons, ombres, polices,
			mouvements et surfaces. Il ne porte aucune couleur propre, donc il se combine avec n'importe
			quelle palette. Un projet importe une palette et un style.
		</p>
		<p>
			Liquid Glass réfracte le fond avec <code>&lt;LiquidGlassFilter /&gt;</code> sur Chromium
			({refraction ? 'actif ici' : 'inactif dans ce navigateur : verre dépoli à la place'}).
		</p>
	</div>

	<div class="picker">
		<Select label="Palette de l'aperçu" bind:value={paletteId} options={paletteOptions} placeholder="" />
	</div>

	{#each STYLES as style (style.id)}
		<section class="variant">
			<h2>{style.label} <small>— {style.description}</small></h2>

			<div class="modes">
				{#each MODES as mode (mode)}
					<div class="preview" style={previewStyle(style, mode)}>
						<p class="mode">{mode === 'light' ? 'Clair' : 'Sombre'}</p>
						<h3>Un titre de section</h3>
						<p class="muted">Texte secondaire, pour les descriptions et les aides.</p>

						<Card>
							<div class="stack">
								<Input label="Adresse e-mail" placeholder="nom@exemple.fr" />
								<div class="row">
									<Button>Action</Button>
									<Button variant="secondary">Secondaire</Button>
									<Button variant="outline">Contour</Button>
									<Badge label="Nouveau" variant="primary" />
								</div>
							</div>
						</Card>
					</div>
				{/each}
			</div>
		</section>
	{/each}
</div>

<style>
	h2 small {
		font-weight: 400;
		color: var(--text-muted);
	}

	.picker {
		max-width: 280px;
		margin-bottom: 24px;
	}

	.modes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
		gap: 16px;
	}

	.preview {
		background-color: var(--bg-base);
		color: var(--text-base);
		font-family: var(--font-body, var(--font-sans));
		line-height: var(--leading-base);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		padding: 24px;
		display: flex;
		flex-direction: column;
		gap: 12px;

		h3 {
			margin: 0;
			color: var(--text-heading);
			font-weight: var(--heading-weight);
			letter-spacing: var(--heading-tracking);
		}

		p {
			margin: 0;
		}
	}

	.mode {
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-subtle);
	}

	.muted {
		color: var(--text-muted);
		font-size: 14px;
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}
</style>
