// Generates registry.json, the shadcn-svelte registry that client projects install from.
// Run with: pnpm registry:build   (Node 24+ runs TypeScript natively)
//
// - Every folder of src/lib/components/ui/ becomes one `registry:ui` item.
// - Every page section of src/lib/components/sections/ becomes one `registry:component` item
//   (kebab-case name: HeroSection -> hero-section), copied to src/lib/components/sections/.
// - Shared helpers become `registry:lib` items; tokens.css and each palette and style CSS a
//   `registry:file` item (palette-<id>, style-<id>).
// - npm and registry dependencies are detected from the imports, so registry.json is never edited
//   by hand. Imports that would break once copied into a client project fail the script.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const UI_DIR = 'src/lib/components/ui';
const SECTIONS_DIR = 'src/lib/components/sections';
const LOOKS = [
	{ prefix: 'palette', dir: 'src/lib/styles/palettes', what: 'Color palette (60-30-10, light and dark)' },
	{ prefix: 'style', dir: 'src/lib/styles/styles', what: 'Style (radii, shadows, fonts, surfaces)' }
];
const HOMEPAGE = 'https://guillaumegiordano.github.io/my-components';

// Category of each component folder. A new component must be added here.
const categories: Record<string, string> = JSON.parse(
	readFileSync(resolve(root, 'scripts/registry-categories.json'), 'utf8')
);

// Shared helpers, as paths relative to src/lib.
const LIB_ITEMS: { name: string; files: string[] }[] = [
	{ name: 'id', files: ['utils/id.ts'] },
	{ name: 'calendar', files: ['utils/calendar.ts'] },
	{ name: 'theme', files: ['theme.svelte.ts'] },
	{ name: 'theme-studio', files: ['themes/studio.svelte.ts', 'themes/palettes.ts', 'themes/styles.ts'] },
	{ name: 'toast', files: ['stores/toast.svelte.ts'] }
];

// Install-time notes for items that need something from the client project.
const DOCS: Record<string, string> = {
	chatbot: 'Chatbot posts to `apiEndpoint` (default /api/chat): add that server route to your project.'
};

type RegistryFile = { path: string; type: string; target?: string };
type RegistryItem = {
	name: string;
	type: string;
	title: string;
	description: string;
	categories?: string[];
	docs?: string;
	dependencies: string[];
	devDependencies: string[];
	registryDependencies: string[];
	files: RegistryFile[];
};

const errors: string[] = [];
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');

// Helper file (relative to src/lib, without extension) -> item name.
const libOwner = new Map<string, string>();
for (const item of LIB_ITEMS) {
	for (const file of item.files) libOwner.set(file.replace(/\.ts$/, ''), item.name);
}

/**
 * Every module specifier imported or re-exported by a source file. Only statements are matched
 * (lines starting with import/export, or `} from` closing a multi-line import, and dynamic
 * `import()`), so a path quoted in a comment is ignored.
 */
function specifiers(source: string): string[] {
	const statement = /^\s*(?:import|export|\})[^'"\n]*?(?:\bfrom\s*|\bimport\s+)['"]([^'"]+)['"]/gm;
	const dynamic = /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
	return [...source.matchAll(statement), ...source.matchAll(dynamic)].map((m) => m[1]);
}

/** npm package name of a bare specifier: `@scope/pkg/sub` -> `@scope/pkg`, `pkg/sub` -> `pkg`. */
function packageName(spec: string): string {
	const parts = spec.split('/');
	return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/**
 * Sorts the imports of one file into npm and registry dependencies.
 * `libPath` is the file's path relative to src/lib, used to resolve relative imports.
 */
function collect(file: string, libPath: string, own: string, deps: Set<string>, regDeps: Set<string>) {
	for (const spec of specifiers(read(file))) {
		if (spec === 'svelte' || spec.startsWith('svelte/') || spec.startsWith('$app/')) continue;

		let target: string;
		if (spec.startsWith('$lib/')) {
			target = spec.slice('$lib/'.length);
		} else if (spec.startsWith('.')) {
			target = posix.normalize(posix.join(posix.dirname(libPath), spec));
			const ownFolder = posix.dirname(libPath);
			const copied = libPath.startsWith('components/ui/') || libPath.startsWith('components/sections/');
			if (copied && posix.dirname(target) !== ownFolder) {
				errors.push(`${file}: relative import "${spec}" leaves the component folder — use $lib/...`);
				continue;
			}
		} else {
			deps.add(packageName(spec));
			continue;
		}

		if (!/\.(js|ts|svelte|css)$/.test(target)) {
			errors.push(`${file}: import "${spec}" has no file extension — #lib aliases need one`);
			continue;
		}

		const ui = target.match(/^components\/ui\/([^/]+)\//);
		if (ui) {
			if (ui[1] !== own) regDeps.add(`local:${ui[1]}`);
			continue;
		}
		const owner = libOwner.get(target.replace(/\.(js|ts)$/, ''));
		if (owner) {
			if (owner !== own) regDeps.add(`local:${owner}`);
			continue;
		}
		errors.push(`${file}: import "${spec}" is neither a component nor a registry helper`);
	}
}

/** Title and description of each showroom page, keyed by slug. */
function showroomEntries(): Map<string, { label: string; description: string }> {
	const source = read('src/lib/showroom/catalog.ts');
	const entries = new Map<string, { label: string; description: string }>();
	const entry = /slug: '([a-z0-9-]+)',\s*label: '((?:[^'\\]|\\.)*)'(?:,\s*description: '((?:[^'\\]|\\.)*)')?/g;
	for (const m of source.matchAll(entry)) {
		const unescape = (s = '') => s.replace(/\\'/g, "'");
		entries.set(m[1], { label: unescape(m[2]), description: unescape(m[3]) });
	}
	return entries;
}

const items: RegistryItem[] = [];

items.push({
	name: 'tokens',
	type: 'registry:file',
	title: 'Design tokens',
	description: 'CSS design tokens (colors, radii, shadows, field font size) with the default blue look and dark mode.',
	docs: 'Import the tokens in your global CSS: @import "$lib/styles/tokens.css" (path relative to that file).',
	dependencies: [],
	devDependencies: [],
	registryDependencies: [],
	files: [{ path: 'src/lib/styles/tokens.css', type: 'registry:file', target: '~/src/lib/styles/tokens.css' }]
});

for (const lib of LIB_ITEMS) {
	const deps = new Set<string>();
	const regDeps = new Set<string>();
	for (const file of lib.files) collect(`src/lib/${file}`, file, lib.name, deps, regDeps);
	items.push({
		name: lib.name,
		type: 'registry:lib',
		title: lib.name,
		description: `Shared helper: ${lib.files.join(', ')}.`,
		dependencies: [...deps].sort(),
		devDependencies: [],
		registryDependencies: [...regDeps].sort(),
		files: lib.files.map((file) => ({
			path: `src/lib/${file}`,
			type: 'registry:lib',
			target: `~/src/lib/${file}`
		}))
	});
}

for (const look of LOOKS) {
	for (const file of readdirSync(resolve(root, look.dir)).filter((f) => f.endsWith('.css')).sort()) {
		const id = file.replace(/\.css$/, '');
		items.push({
			name: `${look.prefix}-${id}`,
			type: 'registry:file',
			title: `${look.prefix === 'palette' ? 'Palette' : 'Style'}: ${id}`,
			description: `${look.what} "${id}": import it after tokens.css.`,
			categories: ['themes'],
			dependencies: [],
			devDependencies: [],
			registryDependencies: ['local:tokens'],
			files: [{ path: `${look.dir}/${file}`, type: 'registry:file', target: `~/${look.dir}/${file}` }]
		});
	}
}

const showroom = showroomEntries();
for (const folder of readdirSync(resolve(root, UI_DIR)).sort()) {
	const dir = `${UI_DIR}/${folder}`;
	const files = readdirSync(resolve(root, dir)).filter((f) => /\.(svelte|ts)$/.test(f)).sort();
	const components = files.filter((f) => f.endsWith('.svelte')).map((f) => f.replace(/\.svelte$/, ''));
	if (!existsSync(resolve(root, dir, 'index.ts'))) errors.push(`${dir}: missing index.ts`);
	if (!categories[folder]) errors.push(`${dir}: no category in scripts/registry-categories.json`);

	const deps = new Set<string>();
	const regDeps = new Set<string>(['local:tokens']);
	for (const file of files) collect(`${dir}/${file}`, `components/ui/${folder}/${file}`, folder, deps, regDeps);

	const main = components.reduce((a, b) => (b.length < a.length ? b : a));
	const page = showroom.get(folder);
	items.push({
		name: folder,
		type: 'registry:ui',
		title: page?.label ?? main,
		description: page?.description || `${components.join(', ')} component.`,
		categories: [categories[folder]],
		...(DOCS[folder] ? { docs: DOCS[folder] } : {}),
		dependencies: [...deps].sort(),
		devDependencies: [],
		registryDependencies: [...regDeps].sort(),
		files: files.map((file) => ({ path: `${dir}/${file}`, type: 'registry:ui' }))
	});
}

/** PascalCase -> kebab-case, keeping acronyms whole: FAQSection -> faq-section. */
const kebab = (name: string) =>
	name
		.replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
		.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
		.toLowerCase();

const itemNames = new Set(items.map((item) => item.name));
for (const file of readdirSync(resolve(root, SECTIONS_DIR)).filter((f) => f.endsWith('.svelte')).sort()) {
	const component = file.replace(/\.svelte$/, '');
	const name = kebab(component);
	if (itemNames.has(name)) errors.push(`${SECTIONS_DIR}/${file}: item name "${name}" is already taken`);

	const deps = new Set<string>();
	const regDeps = new Set<string>(['local:tokens']);
	collect(`${SECTIONS_DIR}/${file}`, `components/sections/${file}`, name, deps, regDeps);
	items.push({
		name,
		type: 'registry:component',
		title: component,
		description: `${component} page section.`,
		categories: ['sections'],
		dependencies: [...deps].sort(),
		devDependencies: [],
		registryDependencies: [...regDeps].sort(),
		files: [
			{
				path: `${SECTIONS_DIR}/${file}`,
				type: 'registry:component',
				target: `~/${SECTIONS_DIR}/${file}`
			}
		]
	});
}

for (const folder of Object.keys(categories)) {
	if (!existsSync(resolve(root, UI_DIR, folder))) errors.push(`registry-categories.json: unknown folder "${folder}"`);
}

if (errors.length) {
	console.error(`registry.json not written — ${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
	process.exit(1);
}

const registry = {
	$schema: 'https://shadcn-svelte.com/schema/registry.json',
	name: 'guillaumeg-ui',
	homepage: HOMEPAGE,
	aliases: { lib: '$lib', ui: '$lib/components/ui', utils: '$lib/utils' },
	items
};
writeFileSync(resolve(root, 'registry.json'), JSON.stringify(registry, null, '\t') + '\n', 'utf8');
console.log(`registry.json: ${items.length} items`);
