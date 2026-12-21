<script lang="ts">
	import '$lib/showroom/demo-page.css';
	import Button from '$lib/components/ui/button/Button.svelte';
	import Select from '$lib/components/ui/select/Select.svelte';
	import { PALETTES, derivePalette, type Palette } from '$lib/themes/palettes';
	import { STYLES, TEXTURES, sceneryCss, styleTokens, type Style } from '$lib/themes/styles';
	import { worstChecks } from '$lib/themes/report';

	type Mode = 'light' | 'dark';
	const modeOptions = [
		{ value: 'light', label: 'Clair' },
		{ value: 'dark', label: 'Sombre' }
	];
	let mode = $state<Mode>('light');

	// Palette + style tokens as inline custom properties: each cell themes its own subtree only.
	function cellStyle(p: Palette, s: Style, m: Mode): string {
		const tokens: Record<string, string> = { ...derivePalette(p, m), ...styleTokens(s, m) };
		const decls = Object.entries(tokens).map(([k, v]) => `${k}: ${v}`);
		if (s.texture) decls.push(TEXTURES[s.texture].replace(/;$/, ''));
		if (s.scenery) decls.push(`background-image: ${sceneryCss(s.scenery)}`);
		return decls.join('; ');
	}

	/** Lowest text contrast of the pair in this mode, over scenery and glass included. */
	function worst(p: Palette, s: Style, m: Mode): number | null {
		const ratios = worstChecks(p, s)
			.filter((c) => c.mode === m)
			.map((c) => c.ratio);
		return ratios.length ? Math.min(...ratios) : null;
	}
</script>

<svelte:head><title>Matrice — Thèmes — My Components</title></svelte:head>

<div class="page">
	<div class="page-header">
		<h1>Matrice palette × style</h1>
		<p>
			Les {PALETTES.length} palettes croisées avec les {STYLES.length} styles. Le chiffre est le plus
			faible contraste de texte de la combinaison, mesuré sur le fond réellement vu (taches de couleur
			et surfaces de verre comprises) ; <code>pnpm generate:themes</code> échoue sous 4.5.
			Les styles sans verre n'ajoutent rien aux contrastes déjà vérifiés de la palette (—).
		</p>
	</div>

	<div class="picker">
		<Select label="Mode" bind:value={mode} options={modeOptions} placeholder="" />
	</div>

	<div class="matrix" style="--cols: {STYLES.length}">
		<div class="corner"></div>
		{#each STYLES as s (s.id)}
			<div class="head" title={s.description}>{s.label}</div>
		{/each}

		{#each PALETTES as p (p.id)}
			<div class="row-head" title={p.description}>{p.label}</div>
			{#each STYLES as s (s.id)}
				{@const ratio = worst(p, s, mode)}
				<div class="cell" style={cellStyle(p, s, mode)}>
					<div class="surface">
						<span class="title">Titre</span>
						<span class="muted">Texte secondaire</span>
						<Button size="sm">Action</Button>
					</div>
					<span class="ratio" class:fail={ratio !== null && ratio < 4.5}>
						{ratio === null ? '—' : ratio.toFixed(1)}
					</span>
				</div>
			{/each}
		{/each}
	</div>
</div>

<style>
	.picker {
		max-width: 200px;
	}

	.matrix {
		display: grid;
		grid-template-columns: 90px repeat(var(--cols), minmax(150px, 1fr));
		gap: 8px;
		overflow-x: auto;
		padding-bottom: 8px;
	}

	.head,
	.row-head {
		font-size: 11px;
		font-weight: 700;
		color: var(--text-muted);
		align-self: center;
	}

	.head {
		text-align: center;
	}

	.cell {
		position: relative;
		background-color: var(--bg-base);
		color: var(--text-base);
		font-family: var(--font-body, var(--font-sans));
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		padding: 12px;
	}

	.surface {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
		padding: 10px;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: color-mix(in srgb, var(--bg-base) var(--surface-opacity), transparent);
		backdrop-filter: var(--surface-backdrop);
		box-shadow: var(--shadow-md), var(--surface-highlight);
	}

	.title {
		font-family: var(--font-display, inherit);
		font-weight: 700;
		color: var(--text-heading);
	}

	.muted {
		font-size: 12px;
		color: var(--text-muted);
	}

	.ratio {
		position: absolute;
		top: 6px;
		right: 8px;
		font-size: 10px;
		font-variant-numeric: tabular-nums;
		color: var(--text-subtle);

		&.fail {
			color: var(--danger, #dc2626);
			font-weight: 700;
		}
	}
</style>
