<script lang="ts">
	import '$lib/showroom/demo-page.css';
	import BentoSection from '$lib/components/sections/BentoSection.svelte';
	import { Zap, Shield, Palette, Smartphone, ChartBar, Globe } from '@lucide/svelte';
</script>

<svelte:head>
	<title>Bento — Sections</title>
</svelte:head>

<div class="page">
	<div class="page-header">
		<h1>Bento</h1>
		<p>
			Grille « bento » : des tuiles de tailles différentes, comme les cases d'une boîte à repas.
			Construite avec <code>Grid</code> et <code>GridItem</code> (<code>span</code> et
			<code>rows</code> par palier) ; elle passe sur une colonne sur mobile. Elle prend le style du
			thème : essayez-la avec Glassmorphism ou Spatial.
		</p>
	</div>

	<BentoSection
		title="Tout ce qu'il faut, au même endroit"
		description="Une seule plateforme pour concevoir, publier et suivre vos projets."
		tiles={[
			{
				title: 'Rapide par défaut',
				description: 'Pages servies en moins de 100 ms, partout dans le monde.',
				icon: Zap,
				span: { base: 1, md: 2 },
				rows: 2,
				accent: true
			},
			{ title: 'Sécurisé', description: 'Chiffrement de bout en bout et sauvegardes quotidiennes.', icon: Shield },
			{ title: 'À votre image', description: '8 palettes et 9 styles combinables.', icon: Palette },
			{
				title: 'Mobile d’abord',
				description: 'Chaque écran est pensé pour le téléphone avant le bureau.',
				icon: Smartphone,
				span: { base: 1, md: 2 }
			},
			{
				title: 'Statistiques claires',
				description: 'Visites, conversions et ventes en un coup d’œil.',
				icon: ChartBar,
				span: { base: 1, md: 1, lg: 2 }
			},
			{
				title: 'Multilingue',
				description: 'Vos contenus traduits et servis dans la bonne langue.',
				icon: Globe,
				span: { base: 1, md: 1, lg: 2 }
			}
		]}
	/>
</div>
