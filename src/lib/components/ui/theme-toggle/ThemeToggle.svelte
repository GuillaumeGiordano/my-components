<script lang="ts">
	import { Sun, Moon } from '@lucide/svelte';
	import { theme } from '$lib/theme.svelte.js';
	import Button from '$lib/components/ui/button/Button.svelte';
</script>

<Button
	variant="secondary"
	icon={theme.isDark ? Sun : Moon}
	onclick={theme.toggle}
	aria-label={theme.isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
/>
