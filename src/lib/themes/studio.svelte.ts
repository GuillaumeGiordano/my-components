// Theme studio — live palette × style switching (opt-in).
//
// Drives <ThemePicker>: the user picks a palette and a style, and the studio injects the same CSS
// the static files contain (paletteToCss + styleToCss) into a <style> element in <head>. Light/dark
// keeps working through the `.dark` rules of that CSS, so nothing is recomputed on toggle.
//
// Consumer apps do NOT need this: they import one palette file and one style file. The studio
// ships every palette and style, so use it only when end users must switch the look at runtime.

import { PALETTES, paletteToCss, type Palette } from './palettes.js';
import { STYLES, STYLE_DEFAULTS, styleToCss, type Style } from './styles.js';

const STYLE_ELEMENT_ID = 'theme-studio';
const STORAGE_KEY = 'theme-studio';
/** Cached CSS, injected before first paint by THEME_STUDIO_INIT_SCRIPT. */
const CSS_CACHE_KEY = 'theme-studio-css';

type Saved = { palette?: string; style?: string };

/**
 * The injected <style> can sit before the app CSS in <head> (the anti-flash script runs first), so
 * at equal specificity the static CSS would win. Doubling the selectors puts the studio on top
 * wherever it sits: `:root` / `html` → `:root:root`, `.dark` → `:root.dark`.
 */
function boost(css: string): string {
	return css
		.replace(/^(\s*):root/gm, '$1:root:root')
		.replace(/^html\b/gm, ':root:root')
		.replace(/^\.dark\b/gm, ':root.dark');
}

/** Undoes the statically imported style (tokens, page background, texture) before a new one. */
const STYLE_RESET =
	`:root {\n${Object.entries(STYLE_DEFAULTS)
		.map(([k, v]) => `  ${k}: ${v};`)
		.join('\n')}\n}\n\n` +
	'html {\n  background-image: none;\n}\n\nhtml::before {\n  content: none;\n}\n\n' +
	// The defaults above would outrank the reduced-motion rule of tokens.css: repeat it.
	'@media (prefers-reduced-motion: reduce) {\n  :root {\n    --transition-fast: 0.01ms;\n    --transition-base: 0.01ms;\n  }\n}\n';

function inject(css: string) {
	let el = document.getElementById(STYLE_ELEMENT_ID) as HTMLStyleElement | null;
	if (!el) {
		el = document.createElement('style');
		el.id = STYLE_ELEMENT_ID;
	}
	el.textContent = css;
	// Last in <head>: after the app CSS, so element rules (headings, body) win too.
	document.head.appendChild(el);
}

function createStudio() {
	// null = not overridden: the statically imported palette / style applies.
	let palette = $state<Palette | null>(null);
	let style = $state<Style | null>(null);

	function apply() {
		const parts: string[] = [];
		if (palette) parts.push(paletteToCss(palette));
		if (style) parts.push(STYLE_RESET, styleToCss(style));
		const css = boost(parts.join('\n'));
		inject(css);
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({ palette: palette?.id, style: style?.id }));
			localStorage.setItem(CSS_CACHE_KEY, css);
		} catch {
			// Storage full or disabled: the choice just won't survive a reload.
		}
	}

	/**
	 * Restores the user's choice. `statics` = the ids imported in the global CSS, so the picker
	 * shows them as active until the user picks something else.
	 */
	function init(statics: Saved = {}) {
		let saved: Saved = {};
		try {
			saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Saved;
		} catch {
			saved = {};
		}
		palette = PALETTES.find((p) => p.id === (saved.palette ?? statics.palette)) ?? null;
		style = STYLES.find((s) => s.id === (saved.style ?? statics.style)) ?? null;
		if (saved.palette || saved.style) apply();
	}

	return {
		/** Active palette, or null when the static one applies and is unknown. */
		get palette() {
			return palette;
		},
		/** Active style, or null when the static one applies and is unknown. */
		get style() {
			return style;
		},
		init,
		setPalette(id: string) {
			palette = PALETTES.find((p) => p.id === id) ?? palette;
			apply();
		},
		setStyle(id: string) {
			style = STYLES.find((s) => s.id === id) ?? style;
			apply();
		}
	};
}

export const themeStudio = createStudio();

/**
 * Anti-flash script for apps using the studio, in place of THEME_INIT_SCRIPT: applies the
 * light/dark mode and the cached palette × style CSS before first paint.
 */
export const THEME_STUDIO_INIT_SCRIPT = `(function(){var d=document.documentElement,dark;try{var m=localStorage.getItem('theme');if(m)dark=m==='dark';}catch(e){}if(dark==null)dark=matchMedia('(prefers-color-scheme: dark)').matches;if(dark)d.classList.add('dark');try{var css=localStorage.getItem('${CSS_CACHE_KEY}');if(css){var s=document.createElement('style');s.id='${STYLE_ELEMENT_ID}';s.textContent=css;document.head.appendChild(s);}}catch(e){}})();`;
