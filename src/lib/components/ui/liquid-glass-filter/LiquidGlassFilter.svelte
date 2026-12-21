<!--
  LiquidGlassFilter — the refraction of the "liquid-glass" style.

  Renders the SVG filter `#liquid-glass` (noise → displacement: the backdrop bends like
  through thick glass) and, only in browsers that can use an SVG filter in `backdrop-filter`
  (Chromium), sets `data-liquid-glass` on <html>. The liquid-glass style CSS then switches
  `--surface-backdrop` to the filter. Elsewhere nothing changes: surfaces stay frosted glass.

  Mount it once, in the root layout, next to the liquid-glass style import.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	let {
		/** Strength of the bend, in pixels. */
		scale = 40,
		/** Size of the waves: lower is wider. */
		frequency = 0.01
	}: { scale?: number; frequency?: number } = $props();

	type UAData = { brands?: { brand: string }[] };

	onMount(() => {
		const ua = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
		const chromium = ua?.brands?.some((b) => b.brand === 'Chromium') ?? false;
		if (!chromium) return;
		const root = document.documentElement;
		root.dataset.liquidGlass = '';
		return () => delete root.dataset.liquidGlass;
	});
</script>

<svg class="liquid-glass-filter" aria-hidden="true" focusable="false">
	<filter id="liquid-glass" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
		<feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves="2" seed="7" result="noise" />
		<feGaussianBlur in="noise" stdDeviation="2" result="soft" />
		<feDisplacementMap in="SourceGraphic" in2="soft" {scale} xChannelSelector="R" yChannelSelector="G" />
	</filter>
</svg>

<style>
	.liquid-glass-filter {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
		pointer-events: none;
	}
</style>
