// Palette catalog and engine — pure data and math, NO runes, NO imports.
// It runs under plain `node` (scripts/generate-themes.ts) and in the app alike.
//
// A palette is three colors following the 60-30-10 rule:
//   main   (60 %) — large backgrounds
//   second (30 %) — text, headings, dark sections (footer)
//   accent (10 %) — calls to action, links, active and focus states
// Every color token of tokens.css is derived from them, in light and dark mode. Dark mode swaps
// the roles of main and second. Derivation happens in OKLCH, where lightness steps look even.

export type Palette = {
	id: string;
	label: string;
	description: string;
	main: string;
	second: string;
	accent: string;
};

export const PALETTES: Palette[] = [
	{ id: 'ocean', label: 'Ocean', description: 'Blanc bleuté · marine · bleu', main: '#f7f9fc', second: '#0f1e36', accent: '#2563eb' },
	{ id: 'amethyst', label: 'Amethyst', description: 'Lavande pâle · aubergine · violet', main: '#f8f6fc', second: '#2a1638', accent: '#7c3aed' },
	{ id: 'marble', label: 'Marble', description: 'Crème · brun ganache · vert volt', main: '#f3eee6', second: '#3b2a22', accent: '#1fd15a' },
	{ id: 'ember', label: 'Ember', description: 'Sable · brun brûlé · orange', main: '#faf5ef', second: '#3a2116', accent: '#ea580c' },
	{ id: 'crimson', label: 'Crimson', description: 'Blanc cassé · noir rougeâtre · rouge', main: '#faf7f6', second: '#2a1214', accent: '#dc2626' },
	{ id: 'gilded', label: 'Gilded', description: 'Ivoire · noir profond · or', main: '#fbf8f1', second: '#16130e', accent: '#c9950c' },
	{ id: 'blossom', label: 'Blossom', description: 'Rose poudré · prune · rose vif', main: '#fcf5f7', second: '#3a1628', accent: '#db2777' },
	{ id: 'graphite', label: 'Graphite', description: 'Gris clair · anthracite · cyan', main: '#f4f6f7', second: '#1c2326', accent: '#0891b2' },
	{ id: 'olive', label: 'Olive', description: 'Vert feuille pâle · olive profond · olive', main: '#f3f4ee', second: '#363c1c', accent: '#565c2f' },
	{ id: 'patina', label: 'Patina', description: 'Gris d’eau · vert encre · vert-de-gris', main: '#f0f4f3', second: '#141f1d', accent: '#4c706d' }
];

// ─── Color math (sRGB ⇄ OKLab / OKLCH) ──────────────────────────────────────

type Rgb = [number, number, number]; // gamma-encoded sRGB channels, 0..1
type Lch = { l: number; c: number; h: number };

function hexToRgb(hex: string): Rgb {
	const n = parseInt(hex.replace('#', ''), 16);
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function rgbToHex(rgb: Rgb): string {
	return '#' + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

function rgbToLch(rgb: Rgb): Lch {
	const [r, g, b] = rgb.map(toLinear);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI };
}

function lchToRgbUnclamped({ l: L, c, h }: Lch): Rgb {
	const A = c * Math.cos((h * Math.PI) / 180);
	const B = c * Math.sin((h * Math.PI) / 180);
	const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
	const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
	const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
	return [
		toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
		toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
		toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
	];
}

const inGamut = (rgb: Rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** OKLCH -> hex, lowering chroma until the color fits in sRGB. */
function lchToHex(lch: Lch): string {
	const color = { ...lch, l: Math.min(1, Math.max(0, lch.l)) };
	let rgb = lchToRgbUnclamped(color);
	while (!inGamut(rgb) && color.c > 0.0005) {
		color.c *= 0.95;
		rgb = lchToRgbUnclamped(color);
	}
	return rgbToHex(rgb);
}

const lch = (hex: string) => rgbToLch(hexToRgb(hex));

/** Same hue and chroma, lightness shifted by `delta` (OKLCH L, 0..1). */
function shift(hex: string, delta: number): string {
	const c = lch(hex);
	return lchToHex({ ...c, l: c.l + delta });
}

/** Same hue, given lightness, chroma scaled by `chroma`. */
function withLightness(hex: string, l: number, chroma = 1): string {
	const c = lch(hex);
	return lchToHex({ l, c: c.c * chroma, h: c.h });
}

/** Mix `a` with `b` in OKLab; `t` = share of `b` (0..1). */
function mix(a: string, b: string, t: number): string {
	const ca = lch(a);
	const cb = lch(b);
	const ab = (x: Lch) => [x.c * Math.cos((x.h * Math.PI) / 180), x.c * Math.sin((x.h * Math.PI) / 180)];
	const [a1, b1] = ab(ca);
	const [a2, b2] = ab(cb);
	const A = a1 + (a2 - a1) * t;
	const B = b1 + (b2 - b1) * t;
	return lchToHex({ l: ca.l + (cb.l - ca.l) * t, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI });
}

/** WCAG 2 relative luminance and contrast ratio. */
function luminance(hex: string): number {
	const [r, g, b] = hexToRgb(hex).map(toLinear);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

/**
 * Moves `hex` lightness away from `bg` (darker on a light background, lighter on a dark one)
 * until it reaches `ratio` against every background, keeping its hue.
 */
function ensureContrast(hex: string, bgs: string[], ratio: number): string {
	const ok = (h: string) => bgs.every((bg) => contrast(h, bg) >= ratio);
	if (ok(hex)) return hex;
	const darken = lch(bgs[0]).l > 0.6;
	const start = lch(hex);
	for (let i = 1; i <= 100; i++) {
		const candidate = lchToHex({ ...start, l: start.l + (darken ? -i : i) * 0.01 });
		if (ok(candidate)) return candidate;
	}
	return darken ? '#000000' : '#ffffff';
}

// ─── Derivation ─────────────────────────────────────────────────────────────

export type PaletteTokens = Record<string, string>;

/** All color tokens of one mode, keyed by CSS custom property name. */
export function derivePalette(p: Palette, mode: 'light' | 'dark'): PaletteTokens {
	const dark = mode === 'dark';
	// Dark mode swaps the 60 % and 30 % roles: a deep "second" background, "main" text.
	const bg = dark ? withLightness(p.second, 0.2, 0.6) : p.main;
	const ink = dark ? p.main : p.second;
	const step = dark ? 1 : -1; // surfaces get lighter in dark mode, darker in light mode

	const bgSubtle = shift(bg, step * 0.02);
	const bgMuted = shift(bg, step * 0.04);
	const bgHover = shift(bg, step * 0.07);

	// Text on the accent fill: a palette color when one is readable (cream or brown on a volt
	// green), else white on an accent darkened just enough to reach 4.5:1.
	let primary = p.accent;
	let primaryFg = [p.main, p.second].find((c) => contrast(c, primary) >= 4.5);
	if (!primaryFg) {
		primaryFg = '#ffffff';
		primary = ensureContrast(primary, ['#ffffff'], 4.6);
	}
	// Hover moves away from the text color, so the contrast only grows.
	const fgIsLight = lch(primaryFg).l > lch(primary).l;
	const primaryHover = shift(primary, fgIsLight ? -0.06 : 0.06);
	const primarySubtle = mix(bg, primary, dark ? 0.28 : 0.14);

	const footerBg = dark ? shift(bg, -0.05) : p.second;
	const footerInk = p.main;

	return {
		'--bg-base': bg,
		'--bg-subtle': bgSubtle,
		'--bg-muted': bgMuted,
		'--bg-hover': bgHover,

		'--border': mix(bg, ink, 0.13),
		'--border-strong': mix(bg, ink, 0.24),

		'--text-heading': ink,
		'--text-base': ensureContrast(mix(ink, bg, 0.08), [bg, bgSubtle], 7),
		'--text-muted': ensureContrast(mix(ink, bg, 0.32), [bg, bgSubtle, bgMuted], 4.5),
		'--text-subtle': ensureContrast(mix(ink, bg, 0.5), [bg, bgSubtle], 3),

		'--primary': primary,
		'--primary-hover': primaryHover,
		'--primary-fg': primaryFg,
		'--primary-subtle': primarySubtle,
		'--primary-subtle-fg': ensureContrast(primary, [primarySubtle], 4.5),
		'--primary-text': ensureContrast(primary, [bg, bgSubtle, bgMuted], 4.5),

		'--secondary': footerBg,
		'--secondary-fg': footerInk,

		'--footer-bg': footerBg,
		'--footer-text': mix(footerInk, footerBg, 0.15),
		'--footer-text-muted': ensureContrast(mix(footerInk, footerBg, 0.35), [footerBg], 4.5),
		'--footer-text-subtle': mix(footerInk, footerBg, 0.55),
		'--footer-border': mix(footerBg, footerInk, 0.12),
		'--footer-brand': footerInk
	};
}

/** Contrast rules every palette must pass, in both modes. Returns the failures. */
export function checkPalette(p: Palette): string[] {
	const failures: string[] = [];
	for (const mode of ['light', 'dark'] as const) {
		const t = derivePalette(p, mode);
		const rules: [string, string, string[], number][] = [
			['text-base', t['--text-base'], [t['--bg-base'], t['--bg-subtle']], 4.5],
			['text-heading', t['--text-heading'], [t['--bg-base'], t['--bg-subtle']], 4.5],
			['text-muted', t['--text-muted'], [t['--bg-base'], t['--bg-subtle'], t['--bg-muted']], 4.5],
			['primary-fg on primary', t['--primary-fg'], [t['--primary'], t['--primary-hover']], 4.5],
			['primary-text', t['--primary-text'], [t['--bg-base'], t['--bg-subtle'], t['--bg-muted']], 4.5],
			['primary-subtle-fg', t['--primary-subtle-fg'], [t['--primary-subtle']], 4.5],
			['secondary-fg on secondary', t['--secondary-fg'], [t['--secondary']], 4.5],
			['footer-text-muted', t['--footer-text-muted'], [t['--footer-bg']], 4.5]
		];
		for (const [name, fg, bgs, min] of rules) {
			for (const bg of bgs) {
				const ratio = contrast(fg, bg);
				if (ratio < min) failures.push(`${p.id} ${mode}: ${name} ${fg} on ${bg} = ${ratio.toFixed(2)} (< ${min})`);
			}
		}
	}
	return failures;
}

/** Static CSS for one palette: light tokens in :root, dark tokens in .dark. */
export function paletteToCss(p: Palette): string {
	const block = (selector: string, tokens: PaletteTokens) =>
		`${selector} {\n${Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;
	return [
		`/* Palette "${p.label}" — ${p.description}. Generated by scripts/generate-themes.ts, do not edit. */`,
		`/* 60-30-10: main ${p.main} · second ${p.second} · accent ${p.accent} */`,
		block(':root', derivePalette(p, 'light')),
		block('.dark', derivePalette(p, 'dark')),
		''
	].join('\n\n');
}
