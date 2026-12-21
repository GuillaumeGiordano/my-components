<script lang="ts">
	import '$lib/showroom/demo-page.css';
	import Button from '$lib/components/ui/button/Button.svelte';
	import Badge from '$lib/components/ui/badge/Badge.svelte';
	import { PALETTES, derivePalette, contrast, type PaletteTokens } from '$lib/themes/palettes';

	const MODES = ['light', 'dark'] as const;

	// Tokens as inline custom properties: the preview panel themes its own subtree only.
	const toStyle = (tokens: PaletteTokens) =>
		Object.entries(tokens)
			.map(([k, v]) => `${k}: ${v}`)
			.join('; ');

	const ratio = (fg: string, bg: string) => contrast(fg, bg).toFixed(1);
</script>

<svelte:head><title>Palettes — Thèmes — My Components</title></svelte:head>

<div class="page">
	<div class="page-header">
		<h1>Palettes</h1>
		<p>
			Chaque palette suit la règle 60-30-10 : <strong>main</strong> pour les grands fonds,
			<strong>second</strong> pour le texte et les sections contrastées, <strong>accent</strong> pour
			les actions. Tous les tokens de couleur en découlent, en clair et en sombre (main et second
			s'inversent). Les contrastes RGAA sont vérifiés par <code>pnpm generate:themes</code>.
		</p>
	</div>

	{#each PALETTES as palette (palette.id)}
		<section class="variant">
			<h2>{palette.label} <small>— {palette.description}</small></h2>

			<div class="ratio-bar" aria-label="Répartition 60-30-10">
				<span style="flex: 60; background: {palette.main}">main 60 % · {palette.main}</span>
				<span style="flex: 30; background: {palette.second}; color: {palette.main}">second 30 %</span>
				<span style="flex: 10; background: {palette.accent}">10 %</span>
			</div>

			<div class="modes">
				{#each MODES as mode (mode)}
					{@const t = derivePalette(palette, mode)}
					<div class="preview" style={toStyle(t)}>
						<p class="mode">{mode === 'light' ? 'Clair' : 'Sombre'}</p>
						<h3>Un titre de section</h3>
						<p>
							Texte courant sur le fond principal, avec
							<a href="#{palette.id}" class="link">un lien en couleur d'accent</a>.
						</p>
						<p class="muted">Texte secondaire, pour les descriptions et les aides.</p>

						<div class="card">
							<div class="row">
								<Button>Action</Button>
								<Button variant="outline">Secondaire</Button>
								<Badge label="Nouveau" variant="primary" />
							</div>
						</div>

						<div class="band">Section « second » — footer, bandeau contrasté</div>

						<p class="ratios">
							texte {ratio(t['--text-base'], t['--bg-base'])} · lien
							{ratio(t['--primary-text'], t['--bg-base'])} · bouton
							{ratio(t['--primary-fg'], t['--primary'])} · bandeau
							{ratio(t['--secondary-fg'], t['--secondary'])}
						</p>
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

	.ratio-bar {
		display: flex;
		height: 40px;
		border-radius: var(--radius-md);
		overflow: hidden;
		border: 1px solid var(--border);
		margin-bottom: 12px;
		font-size: 12px;

		span {
			display: flex;
			align-items: center;
			padding: 0 10px;
			white-space: nowrap;
			overflow: hidden;
		}
	}

	.modes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 16px;
	}

	.preview {
		background: var(--bg-base);
		color: var(--text-base);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 10px;

		h3 {
			margin: 0;
			color: var(--text-heading);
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

	.link {
		color: var(--primary-text);
		text-decoration: underline;
	}

	.muted {
		color: var(--text-muted);
		font-size: 14px;
	}

	.card {
		background: var(--bg-subtle);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		padding: 12px;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}

	.band {
		background: var(--secondary);
		color: var(--secondary-fg);
		border-radius: var(--radius-md);
		padding: 12px;
		font-size: 14px;
	}

	.ratios {
		font-size: 12px;
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}
</style>
