// Contrast report of every palette × style pair (build time and showroom).
//
// A palette is checked on its own flat backgrounds (checkPalette). Translucent styles change what
// sits behind the text: the page shows the scenery blobs, and a glass surface lets them through.
// Showroom and build only (not a registry item), hence the .ts imports that plain node needs.
// This module rebuilds that color the way the browser composites it (sRGB alpha blending, like
// `color-mix(in srgb, …)`) at the strongest point of each blob, and checks the text on it.

import { PALETTES, contrast, derivePalette, type Palette } from './palettes.ts';
import { STYLES, STYLE_DEFAULTS, styleTokens, type Style } from './styles.ts';

export type ContrastCheck = {
	mode: 'light' | 'dark';
	/** Where the text sits: "page" (over the scenery) or "surface" (card over the scenery). */
	place: 'page' | 'surface';
	text: string;
	ratio: number;
	min: number;
};

const MODES = ['light', 'dark'] as const;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/** `color-mix(in srgb, a, b t%)`: t of b over a. */
function srgbMix(a: string, b: string, t: number): string {
	const ca = rgb(a);
	const cb = rgb(b);
	return hex(ca.map((v, i) => v + (cb[i] - v) * t));
}

const percent = (v: string | undefined) => (v ? parseFloat(v) / 100 : 1);

/** Every text check of one palette × style pair, failing or not. */
export function contrastChecks(p: Palette, s: Style): ContrastCheck[] {
	const checks: ContrastCheck[] = [];
	for (const mode of MODES) {
		const t = derivePalette(p, mode);
		const tokens = { ...STYLE_DEFAULTS, ...styleTokens(s, mode) };
		const bg = t['--bg-base'];
		const opacity = percent(tokens['--surface-opacity']);

		// Strongest point of each blob, over the page background.
		const behind = s.scenery
			? [srgbMix(bg, t['--primary'], s.scenery / 100), srgbMix(bg, t['--secondary'], (s.scenery * 0.7) / 100)]
			: [bg];

		const texts: [string, string, number][] = [
			['text-base', t['--text-base'], 4.5],
			['text-muted', t['--text-muted'], 4.5],
			['primary-text', t['--primary-text'], 4.5]
		];
		for (const back of behind) {
			if (s.scenery) {
				for (const [name, color, min] of texts) {
					checks.push({ mode, place: 'page', text: name, ratio: contrast(color, back), min });
				}
			}
			if (opacity < 1) {
				const surface = srgbMix(back, bg, opacity);
				for (const [name, color, min] of texts) {
					checks.push({ mode, place: 'surface', text: name, ratio: contrast(color, surface), min });
				}
			}
		}
	}
	return checks;
}

/** Worst ratio per check name, for the showroom matrix. */
export function worstChecks(p: Palette, s: Style): ContrastCheck[] {
	const worst = new Map<string, ContrastCheck>();
	for (const c of contrastChecks(p, s)) {
		const key = `${c.mode}·${c.place}·${c.text}`;
		const prev = worst.get(key);
		if (!prev || c.ratio < prev.ratio) worst.set(key, c);
	}
	return [...worst.values()];
}

/** Failure messages of every pair: empty when everything passes. */
export function checkAllPairs(): string[] {
	const failures: string[] = [];
	for (const p of PALETTES) {
		for (const s of STYLES) {
			for (const c of worstChecks(p, s)) {
				if (c.ratio < c.min) {
					failures.push(
						`${p.id} × ${s.id} (${c.mode}, ${c.place}): ${c.text} ${c.ratio.toFixed(2)} < ${c.min}`
					);
				}
			}
		}
	}
	return failures;
}
