// Style catalog — pure data, NO runes, NO imports.
// It runs under plain `node` (scripts/generate-themes.ts) and in the app alike.
//
// A style is the "material and personality" of the UI, independent from the colors:
// radii, shadows, fonts, motion, and the surface tokens of tokens.css (opacity, backdrop,
// highlight, field inset and control depth). It never sets a color of its own: shadows
// and edges are mixed from the palette tokens, so every style works with every palette.
// A project imports one palette file and one style file.

export type StyleTokens = Record<string, string>;

export type Style = {
	id: string;
	label: string;
	description: string;
	/** Tokens for both modes (`:root`). */
	tokens: StyleTokens;
	/** Overrides for dark mode (`.dark`), e.g. softer light edges on a dark background. */
	dark?: StyleTokens;
	/** Heading weight / tracking and body line-height, applied to h1–h4 and body text. */
	typography?: { weight: string; tracking: string; leading: string };
	/** Background pattern drawn over the page. */
	texture?: 'dots' | 'lines' | 'grid';
	/**
	 * Page background of palette-colored blobs, glass needs something behind it to blur: the
	 * strength (%) of the primary blob; the secondary blob gets 70 % of it.
	 */
	scenery?: number;
	/**
	 * Tokens applied only when the LiquidGlassFilter component is mounted and the browser can
	 * refract through an SVG filter (`:root[data-liquid-glass]`). Without it, `tokens` is the fallback.
	 */
	enhanced?: StyleTokens;
};

// ─── Shared values ──────────────────────────────────────────────────────────

const FONT_CONDENSED = 'Impact, "Arial Narrow", "Franklin Gothic Medium", sans-serif';
const FONT_GEOMETRIC = '"Trebuchet MS", "Century Gothic", Futura, sans-serif';
const EASE_SMOOTH = { '--transition-fast': '0.25s ease', '--transition-base': '0.4s ease' };
const EASE_SPRING = {
	'--transition-fast': '0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
	'--transition-base': '0.45s cubic-bezier(0.34, 1.56, 0.64, 1)'
};

const radii = (sm: number, md: number, lg: number, xl: number): StyleTokens => ({
	'--radius-sm': `${sm}px`,
	'--radius-md': `${md}px`,
	'--radius-lg': `${lg}px`,
	'--radius-xl': `${xl}px`
});

/** Background-relative shade: `amount` % of `towards` mixed into the page background. */
const bgMix = (towards: 'black' | 'white', amount: number) =>
	`color-mix(in srgb, var(--bg-base), ${towards} ${amount}%)`;

/** Neumorphic pair of shadows: dark bottom-right, light top-left (inset when pressed). */
const neu = (offset: number, blur: number, dark: number, light: number, inset = false) => {
	const i = inset ? 'inset ' : '';
	return `${i}${offset}px ${offset}px ${blur}px ${bgMix('black', dark)}, ${i}-${offset}px -${offset}px ${blur}px ${bgMix('white', light)}`;
};

/** Soft blobs of the palette colors behind translucent surfaces. */
export const sceneryCss = (strength: number) =>
	[
		`radial-gradient(40rem 30rem at 12% 8%, color-mix(in srgb, var(--primary) ${strength}%, transparent), transparent 70%)`,
		`radial-gradient(36rem 28rem at 88% 30%, color-mix(in srgb, var(--secondary) ${Math.round(strength * 0.7)}%, transparent), transparent 70%)`,
		`radial-gradient(44rem 32rem at 50% 100%, color-mix(in srgb, var(--primary) ${Math.round(strength * 0.6)}%, transparent), transparent 70%)`
	].join(', ');

// ─── Catalog ────────────────────────────────────────────────────────────────

export const STYLES: Style[] = [
	{
		id: 'default',
		label: 'Default',
		description: 'Plat, sobre et équilibré — le rendu de base de la bibliothèque',
		tokens: {}
	},
	{
		id: 'minimal',
		label: 'Minimalism',
		description: "Angles fins, ombres presque absentes, beaucoup d'air, mouvements doux",
		tokens: {
			...radii(2, 4, 6, 8),
			'--shadow-sm': 'none',
			'--shadow-md': '0 1px 2px rgba(0, 0, 0, 0.04)',
			'--shadow-lg': '0 4px 12px rgba(0, 0, 0, 0.06)',
			...EASE_SMOOTH
		},
		typography: { weight: '600', tracking: '-0.01em', leading: '1.75' }
	},
	{
		id: 'maximal',
		label: 'Maximalism',
		description: 'Titres massifs, grands rayons, ombres colorées, motifs et rebonds',
		tokens: {
			...radii(8, 14, 20, 28),
			'--shadow-sm': '0 4px 12px color-mix(in srgb, var(--primary) 22%, transparent)',
			'--shadow-md': '0 10px 30px color-mix(in srgb, var(--primary) 30%, transparent)',
			'--shadow-lg': '0 24px 60px color-mix(in srgb, var(--primary) 40%, transparent)',
			'--surface-highlight': 'inset 0 0 0 2px color-mix(in srgb, var(--primary) 25%, transparent)',
			'--control-depth': '0 5px 0 color-mix(in srgb, var(--primary), black 35%)',
			'--font-display': FONT_CONDENSED,
			...EASE_SPRING
		},
		typography: { weight: '800', tracking: '-0.04em', leading: '1.45' },
		texture: 'dots'
	},
	{
		id: 'neumorphism',
		label: 'Neumorphism',
		description: 'Surfaces de la couleur du fond, en relief ou creusées par une double ombre',
		tokens: {
			...radii(8, 14, 20, 28),
			'--border': 'color-mix(in srgb, var(--bg-base), var(--text-base) 5%)',
			'--border-strong': 'color-mix(in srgb, var(--bg-base), var(--text-base) 12%)',
			'--shadow-sm': neu(3, 6, 14, 70),
			'--shadow-md': neu(6, 14, 16, 80),
			'--shadow-lg': neu(10, 24, 18, 80),
			'--surface-highlight': neu(6, 14, 16, 80),
			'--field-inset': neu(3, 6, 14, 75, true),
			'--control-depth': neu(4, 10, 14, 75),
			...EASE_SMOOTH
		},
		dark: {
			'--shadow-sm': neu(3, 6, 40, 5),
			'--shadow-md': neu(6, 14, 45, 6),
			'--shadow-lg': neu(10, 24, 50, 6),
			'--surface-highlight': neu(6, 14, 45, 6),
			'--field-inset': neu(3, 6, 45, 5, true),
			'--control-depth': neu(4, 10, 45, 6)
		}
	},
	{
		id: 'claymorphism',
		label: 'Claymorphism',
		description: "Formes gonflées comme de la pâte à modeler : très arrondies, reliefs internes doux",
		tokens: {
			...radii(12, 20, 28, 36),
			'--border': 'color-mix(in srgb, var(--bg-base), var(--text-base) 6%)',
			'--shadow-sm': '0 6px 12px color-mix(in srgb, var(--primary) 12%, transparent)',
			'--shadow-md': '0 14px 28px color-mix(in srgb, var(--primary) 18%, transparent)',
			'--shadow-lg': '0 24px 48px color-mix(in srgb, var(--primary) 22%, transparent)',
			'--surface-highlight': `inset -6px -8px 14px ${bgMix('black', 7)}, inset 6px 8px 14px ${bgMix('white', 70)}`,
			'--field-inset': `inset 2px 3px 6px ${bgMix('black', 10)}`,
			'--control-depth':
				'inset -3px -4px 8px rgba(0, 0, 0, 0.18), inset 3px 4px 8px rgba(255, 255, 255, 0.45), 0 8px 16px color-mix(in srgb, var(--primary) 25%, transparent)',
			'--font-display': FONT_GEOMETRIC,
			'--font-body': FONT_GEOMETRIC,
			...EASE_SPRING
		},
		dark: {
			'--surface-highlight': `inset -6px -8px 14px ${bgMix('black', 40)}, inset 6px 8px 14px ${bgMix('white', 8)}`,
			'--field-inset': `inset 2px 3px 6px ${bgMix('black', 45)}`
		}
	},
	{
		id: 'skeuomorphism',
		label: 'Skeuomorphism',
		description: 'Matières réalistes : boutons bombés et brillants, champs gravés, reliefs et texture',
		tokens: {
			...radii(4, 6, 8, 10),
			'--shadow-sm': '0 1px 2px rgba(0, 0, 0, 0.25)',
			'--shadow-md': '0 2px 4px rgba(0, 0, 0, 0.2), 0 8px 16px rgba(0, 0, 0, 0.15)',
			'--shadow-lg': '0 4px 8px rgba(0, 0, 0, 0.25), 0 20px 40px rgba(0, 0, 0, 0.25)',
			'--surface-highlight': 'inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 -1px 0 rgba(0, 0, 0, 0.06)',
			'--field-inset': 'inset 0 2px 3px rgba(0, 0, 0, 0.18), inset 0 -1px 0 rgba(255, 255, 255, 0.5)',
			'--control-depth':
				'inset 0 10px 12px -6px rgba(255, 255, 255, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -2px 0 rgba(0, 0, 0, 0.18), 0 1px 2px rgba(0, 0, 0, 0.3)'
		},
		dark: {
			'--surface-highlight': 'inset 0 1px 0 rgba(255, 255, 255, 0.1), inset 0 -1px 0 rgba(0, 0, 0, 0.3)',
			'--field-inset': 'inset 0 2px 4px rgba(0, 0, 0, 0.5), inset 0 -1px 0 rgba(255, 255, 255, 0.06)'
		},
		texture: 'lines'
	},
	{
		id: 'glassmorphism',
		label: 'Glassmorphism',
		description: 'Verre dépoli : surfaces translucides et floutées sur un fond coloré, liseré clair',
		tokens: {
			...radii(8, 12, 16, 20),
			// Light: white edges vanish on a light page (same fix as spatial): faint dark edge
			// plus a soft drop shadow. Dark keeps the white edges (see `dark`).
			'--border': 'color-mix(in srgb, var(--text-base) 12%, transparent)',
			'--surface-opacity': '55%',
			'--surface-backdrop': 'blur(16px) saturate(160%)',
			'--surface-highlight':
				'inset 0 1px 0 color-mix(in srgb, white 60%, transparent), 0 8px 24px -12px rgba(0, 0, 0, 0.18)',
			'--shadow-md': '0 8px 32px rgba(0, 0, 0, 0.12)',
			'--shadow-lg': '0 16px 48px rgba(0, 0, 0, 0.18)',
			...EASE_SMOOTH
		},
		dark: {
			'--border': 'color-mix(in srgb, white 14%, transparent)',
			'--surface-highlight': 'inset 0 1px 0 color-mix(in srgb, white 18%, transparent)',
			'--shadow-md': '0 8px 32px rgba(0, 0, 0, 0.4)',
			'--shadow-lg': '0 16px 48px rgba(0, 0, 0, 0.5)'
		},
		scenery: 8
	},
	{
		id: 'liquid-glass',
		label: 'Liquid Glass',
		description: 'Verre liquide : le fond se réfracte sur les bords, reflets vifs, formes très arrondies',
		tokens: {
			...radii(12, 18, 26, 32),
			// Light: same fix as spatial and glassmorphism (faint dark edge + soft drop shadow).
			'--border': 'color-mix(in srgb, var(--text-base) 12%, transparent)',
			'--surface-opacity': '35%',
			'--surface-backdrop': 'blur(10px) saturate(180%) brightness(1.05)',
			'--surface-highlight':
				'inset 0 1px 1px color-mix(in srgb, white 80%, transparent), inset 0 -1px 1px color-mix(in srgb, white 25%, transparent), inset 0 0 18px color-mix(in srgb, white 25%, transparent), 0 10px 30px -14px rgba(0, 0, 0, 0.2)',
			'--control-depth': 'inset 0 1px 1px color-mix(in srgb, white 55%, transparent)',
			'--shadow-md': '0 10px 30px rgba(0, 0, 0, 0.14)',
			'--shadow-lg': '0 20px 50px rgba(0, 0, 0, 0.2)',
			...EASE_SPRING
		},
		dark: {
			'--border': 'color-mix(in srgb, white 20%, transparent)',
			'--surface-highlight':
				'inset 0 1px 1px color-mix(in srgb, white 30%, transparent), inset 0 -1px 1px color-mix(in srgb, white 8%, transparent), inset 0 0 18px color-mix(in srgb, white 6%, transparent)',
			'--control-depth': 'inset 0 1px 1px color-mix(in srgb, white 25%, transparent)'
		},
		enhanced: { '--surface-backdrop': 'url(#liquid-glass) blur(3px) saturate(180%) brightness(1.05)' },
		scenery: 8
	},
	{
		id: 'spatial',
		label: 'Spatial',
		description: 'Interface spatiale : panneaux de verre sombre qui flottent en profondeur, grands rayons',
		tokens: {
			...radii(14, 20, 28, 36),
			// Light: white edges vanish on a light page, so a faint dark edge plus a soft drop
			// shadow lift the panels. Dark keeps the white glass edges (see `dark`).
			'--border': 'color-mix(in srgb, var(--text-base) 14%, transparent)',
			'--surface-opacity': '70%',
			'--surface-backdrop': 'blur(28px) saturate(150%)',
			'--surface-highlight':
				'inset 0 1px 0 color-mix(in srgb, white 60%, transparent), 0 10px 30px -14px rgba(0, 0, 0, 0.22)',
			'--shadow-sm': '0 4px 12px rgba(0, 0, 0, 0.12)',
			'--shadow-md': '0 18px 40px -8px rgba(0, 0, 0, 0.25)',
			'--shadow-lg': '0 40px 80px -12px rgba(0, 0, 0, 0.35)',
			'--control-depth': '0 6px 16px -4px rgba(0, 0, 0, 0.3)',
			...EASE_SPRING
		},
		dark: {
			'--border': 'color-mix(in srgb, white 12%, transparent)',
			'--surface-highlight':
				'inset 0 1px 0 color-mix(in srgb, white 16%, transparent), 0 0 0 1px color-mix(in srgb, white 5%, transparent)'
		},
		typography: { weight: '600', tracking: '-0.02em', leading: '1.6' },
		scenery: 8
	}
];

/**
 * Base values (as in tokens.css) of every token a style may set, palette colors excepted.
 * The theme studio writes them before a newly picked style, so nothing of the statically
 * imported style survives the switch.
 */
export const STYLE_DEFAULTS: StyleTokens = {
	'--radius-sm': '4px',
	'--radius-md': '6px',
	'--radius-lg': '8px',
	'--radius-xl': '10px',
	'--shadow-sm': '0 1px 2px rgba(0, 0, 0, 0.06)',
	'--shadow-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
	'--shadow-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
	'--surface-opacity': '100%',
	'--surface-backdrop': 'none',
	'--surface-highlight': '0 0 #0000',
	'--field-inset': '0 0 #0000',
	'--control-depth': '0 0 #0000',
	'--font-display': 'var(--font-sans)',
	'--font-body': 'var(--font-sans)',
	'--transition-fast': '0.15s ease',
	'--transition-base': '0.25s ease',
	'--heading-weight': '700',
	'--heading-tracking': '-0.025em',
	'--leading-base': '1.6'
};

// ─── CSS ────────────────────────────────────────────────────────────────────

export const TEXTURES: Record<NonNullable<Style['texture']>, string> = {
	dots: 'background-image: radial-gradient(circle, var(--texture-color, rgba(0, 0, 0, 0.055)) 1px, transparent 1px); background-size: 20px 20px;',
	lines:
		'background-image: repeating-linear-gradient(0deg, var(--texture-color, rgba(0, 0, 0, 0.04)) 0px, var(--texture-color, rgba(0, 0, 0, 0.04)) 1px, transparent 1px, transparent 28px);',
	grid: 'background-image: linear-gradient(var(--texture-color, rgba(0, 0, 0, 0.05)) 1px, transparent 1px), linear-gradient(90deg, var(--texture-color, rgba(0, 0, 0, 0.05)) 1px, transparent 1px); background-size: 24px 24px;'
};

/** All tokens of a style for one mode (used by the showroom preview). */
export function styleTokens(s: Style, mode: 'light' | 'dark'): StyleTokens {
	return mode === 'dark' ? { ...s.tokens, ...s.dark } : { ...s.tokens };
}

/** Static CSS for one style: tokens, dark overrides, typography, body font and texture. */
export function styleToCss(s: Style): string {
	const block = (selector: string, tokens: StyleTokens) =>
		`${selector} {\n${Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;
	const parts = [`/* Style "${s.label}" — ${s.description}. Generated by scripts/generate-themes.ts, do not edit. */`];

	const root: StyleTokens = { ...s.tokens };
	if (s.typography) {
		root['--heading-weight'] = s.typography.weight;
		root['--heading-tracking'] = s.typography.tracking;
		root['--leading-base'] = s.typography.leading;
	}
	if (Object.keys(root).length) parts.push(block(':root', root));
	if (s.dark) parts.push(block('.dark', s.dark));

	if (s.typography) {
		parts.push(
			'h1,\nh2,\nh3,\nh4 {\n  font-weight: var(--heading-weight) !important;\n  letter-spacing: var(--heading-tracking) !important;\n}',
			'body,\np {\n  line-height: var(--leading-base);\n}'
		);
	}
	if (s.tokens['--font-body']) parts.push('body {\n  font-family: var(--font-body);\n}');
	if (s.enhanced) parts.push(block(':root[data-liquid-glass]', s.enhanced));
	if (s.scenery) {
		parts.push(`html {\n  background-image: ${sceneryCss(s.scenery)};\n  background-attachment: fixed;\n}`);
	}
	// Users who ask for less transparency get opaque, unblurred surfaces.
	if (s.tokens['--surface-backdrop'] || s.tokens['--surface-opacity']) {
		parts.push(
			'@media (prefers-reduced-transparency: reduce) {\n  :root,\n  :root[data-liquid-glass] {\n    --surface-opacity: 100%;\n    --surface-backdrop: none;\n  }\n}'
		);
	}
	// Styles with springy or slow motion still honor the user's reduced-motion setting.
	if (s.tokens['--transition-fast']) {
		parts.push(
			'@media (prefers-reduced-motion: reduce) {\n  :root {\n    --transition-fast: 0.01ms;\n    --transition-base: 0.01ms;\n  }\n}'
		);
	}
	if (s.texture) {
		parts.push(
			`html::before {\n  content: "";\n  position: fixed;\n  inset: 0;\n  pointer-events: none;\n  z-index: 1;\n  ${TEXTURES[s.texture]}\n}`
		);
	}
	return parts.join('\n\n') + '\n';
}
