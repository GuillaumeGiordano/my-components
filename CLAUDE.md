# @guillaumeg/ui — Reference for Claude

## ⚠️ Rules — read before writing any code

1. **Always use library components.** Never use raw `<input>`, `<select>`, `<textarea>`, `<button>` when a library component exists.
2. **Before assuming a component supports a prop, snippet or slot — read its source file.** Do not invent props.
3. **CSS variables use the library naming, not a `--color-*` prefix.** See the token table below.
4. **When in doubt about a component's API, read `src/lib/components/ui/<name>/<Name>.svelte`.**
5. **Text typed into a field uses `font-size: var(--field-font-size)`, never a fixed size under 16px.**
   iOS zooms into any field whose text is under 16px as soon as it is touched, and the page stays
   zoomed: it looks wider than the phone, cut on the right. `--field-font-size` is 14px, and 16px on
   touch screens (`@media (pointer: coarse)` in `tokens.css`). Applies to every `<input>` the user
   types into (text, search, email, number…), `<select>` and `<textarea>` — not to labels, hints,
   checkboxes, radios or hidden inputs.
6. **Component layout is flat, one folder per component: `src/lib/components/ui/<kebab-name>/`**
   holding `<Name>.svelte` and an `index.ts` (closely related parts share a folder, e.g. `grid/`
   holds Grid and GridItem). Categories live in the showroom catalog (`src/lib/showroom/catalog.ts`),
   not in folders. Sections (`src/lib/components/sections/`) are showroom examples, not shipped.
7. **Imports inside `components/ui/` are written for the registry**: components are copied into
   client projects by the shadcn-svelte CLI, which rewrites the `$lib/...` prefix to the client's
   aliases and keeps the rest of the path. So:
   - import another component or helper through `$lib/...`, never a relative path to another folder
     (`./` is fine inside the same folder);
   - always write the file extension: `$lib/utils/id.js`, `$lib/theme.svelte.js`,
     `$lib/components/ui/button/Button.svelte`. SvelteKit 3 `#lib` aliases are Node subpath
     imports and do not guess extensions or `index` files.

---

## CSS Design Tokens — variable names

The library defines these in `src/lib/styles/tokens.css` (imported via `@guillaumeg/ui/styles/tokens.css`).

| Token | Light default | Usage |
|---|---|---|
| `--bg-base` | `#ffffff` | Page background |
| `--bg-subtle` | `#f8fafc` | Sidebar, cards, panels |
| `--bg-muted` | `#f1f5f9` | Disabled areas, preview |
| `--bg-hover` | `#e2e8f0` | Hover states |
| `--border` | `#e2e8f0` | Default borders |
| `--border-strong` | `#cbd5e1` | Emphasis borders |
| `--text-base` | `#1e293b` | Primary text |
| `--text-muted` | `#475569` | Secondary text |
| `--text-subtle` | `#94a3b8` | Placeholders, hints |
| `--text-heading` | `#0f172a` | Headings |
| `--primary` | `#2563eb` | Accent color (changes per palette) |
| `--primary-hover` | `#1d4ed8` | Accent hover |
| `--primary-fg` | `#ffffff` | Text on primary bg |
| `--primary-subtle` | `#dbeafe` | Light accent bg |
| `--primary-subtle-fg` | `#1d4ed8` | Text on light accent bg |
| `--radius-sm/md/lg/xl` | 4/6/8/10px | Border radii |
| `--shadow-sm/md/lg` | — | Box shadows |
| `--transition-fast` | `0.15s ease` | Fast transitions |
| `--transition-base` | `0.25s ease` | Default transitions |
| `--field-font-size` | `14px` (`16px` on touch screens) | Text typed into a field — see rule 5 (iOS zoom) |

> **Do NOT use `--color-bg`, `--color-text`, `--color-primary`, etc.** Those are app-level aliases, not library tokens. Always use the library token names directly in library component source files.

Dark mode: overridden via `.dark` class on `<html>`. Applied automatically by `theme.init()`.

---

## Component catalog — what replaces what

### Forms (always prefer over raw HTML)

| Use this | Instead of | Key props |
|---|---|---|
| `<Input>` | `<input type="text">` | `label?`, `name?`, `bind:value`, `placeholder`, `error`, `disabled`, `type`, `required` |
| `<NumberInput>` | `<input type="number">` | `bind:value` (number), `min`, `max`, `step`, `label?`, `disabled` — has +/− steppers, **no `name` prop** |
| `<Select>` | `<select>` | `label?`, `name?`, `bind:value`, `options: {value,label}[]`, `placeholder`, `error`, `disabled` |
| `<Textarea>` | `<textarea>` | `label`, `name?`, `bind:value`, `rows`, `placeholder`, `resize`, `error`, `disabled` |
| `<DatePicker>` | `<input type="date">` | `label`, `name?` (renders hidden input), `bind:value` (ISO string), `min`, `max` — opens calendar |
| `<Checkbox>` | `<input type="checkbox">` | `label`, `bind:checked`, `name?`, `disabled` |
| `<Switch>` | `<input type="checkbox">` (toggle) | `label`, `bind:checked`, `disabled` |
| `<RadioGroup>` | `<input type="radio">` group | `legend` (**not `label`**), `bind:value`, `options: {value,label}[]`, `orientation` |
| `<SelectMulti>` | multiple `<select>` | `label`, `bind:value` (string[]), `options` |
| `<SelectSearch>` | searchable `<select>` | `label`, `bind:value`, `options`, `placeholder` |
| `<TagInput>` | custom tag field | `label`, `bind:tags` (string[]) |
| `<Slider>` | `<input type="range">` | `bind:value`, `min`, `max`, `step`, `label?` |
| `<FileInput>` | `<input type="file">` | `label`, `name?`, `accept`, `multiple` |

> `Input` and `Select` — `label` is **optional**. If omitted, no `<label>` element is rendered (useful for unlabeled inline fields in table rows).

> `NumberInput` — has **no `name` prop**. For form submission, bind to a state variable and submit via a hidden input or JSON payload.

> `DatePicker` — renders its own `<input type="hidden" name value>` internally when `name` is provided. Do NOT add a separate hidden input.

### UI components

| Component | Usage |
|---|---|
| `<Button>` | All clickable actions. Props: `variant` (primary/secondary/outline/ghost/danger), `size`, `icon`, `iconRight`, `loading`, `href`, `type`, `disabled` |
| `<Card>` | Content panels. Snippets: `{#snippet header()}`, `{#snippet footer()}`. Props: `padding` (sm/md/lg) |
| `<Badge>` | Status labels. Props: `label`, `variant` (default/primary/success/warning/danger/info) |
| `<Alert>` | Inline messages. Props: `variant`, `title`, `dismissible`, `icon`, `onclose`. **No `description` prop** — put the body text in the default children slot: `<Alert title="…">body</Alert>` |
| `<Modal>` | Dialog. Props: `id`, `title`, `variant` (default/drawer/bottom-sheet), `size`, `overlayClose`. Snippets: `{#snippet footer(close)}` |
| `<Tabs>` | Tab navigation. Props: `tabs: {id,label}[]`, `bind:value`, `variant`. Snippet `children` receives the active tab id: `{#snippet children(activeId)}` |
| `<Table>` | Data table. Props: `columns`, `rows`, `selectable`, `striped`, `stickyHeader`, `emptyLabel` (**not `loading`/`empty`**), `bind:selected`, `onrowclick` |
| `<Pagination>` | Page controls. Props: `bind:page`, `total`, `siblings`, `perPage`, `perPageOptions`, `onchange`, `onPerPageChange`. **No `totalPages` prop** — it derives pages from `total`/`perPage` |
| `<Breadcrumb>` | Navigation trail. Props: `items: {label,href?}[]`, `showHome`, `maxItems` |
| `<Avatar>` | User avatar. Props: `name`, `src?`, `alt`, `size`, `shape` |
| `<Stepper>` | Step indicator. Props: `steps: {label,description?,icon?}[]` (**objects, not `string[]`**), `current`, `orientation`, `variant` |
| `<Spinner>` | Loading spinner. Props: `size` (xs/sm/md/lg/xl), `color` (primary/white/muted) |
| `<EmptyState>` | Empty list placeholder. Props: `title`, `description`, `icon?`, `cta`, `size` |
| `<Skeleton>` | Loading placeholder. Props: `variant` (rect/text/circle), `width`, `height`, `lines`, `circle`. **No `rounded` prop** |
| `<Progress>` | Progress bar. Props: `value`, `max`, `variant` (linear/circular), `label?`, `showValue`, `color` |
| `<Tooltip>` | Hover tooltip. Props: `tip` (**not `text`**), `position` |
| `<CopyButton>` | Copy to clipboard. Props: `text` |
| `<Toaster>` | Toast container — add once in root layout |
| `<ThemeToggle>` | Light/dark toggle button — no props |
| `<ThemePicker>` | Palette + style picker (runtime switching) — no props, needs `themeStudio.init({ palette, style })` (the statically imported ids) |
| `<LiquidGlassFilter>` | SVG refraction for the `liquid-glass` style (Chromium; others keep frosted glass) — mount once |

### Layout

| Component | Usage |
|---|---|
| `<Sidebar>` | Navigation sidebar. Props: `groups: SidebarGroup[]`, `bind:collapsed`, `activeHref`, `shortkey`. Snippets: `{#snippet header()}`, `{#snippet footer()}` — optionnels, rendus en haut/bas avec bordure séparatrice. |
| `<Navbar>` | Top navigation bar. Props: `items?: NavItem[]`, `mobileMenu` (drawer/popover/fullscreen), `spy` (scroll spy: auto-highlights the item whose `#anchor` section crosses the viewport center), `burger`, `position` (top/bottom). Snippets: `{#snippet brand()}` (**not a `logo` prop**), `{#snippet actionBtn()}` (**not `actions`**) |
| `<Footer>` | Page footer |
| `<Grid>` + `<GridItem>` | Responsive layout grid (dashboards…), responsive on the GRID's width (container queries). `Grid` props: `cols` (number or per tier, default `{ base: 1, md: 2, lg: 5 }`), `gap` (`'20px'`), `rowHeight` (min row height = unit of `rows`, `'180px'`, `'auto'` to disable), `dense` (`true`), `class`. `GridItem` props: `span`, `rows`, `col`, `row` (number or per tier, clamped to the tier's column count; `rows` ignored on 1-column tiers), `fill` (child takes the cell height, `true`), `hideBelow` (`'sm'\|'md'\|'lg'\|'xl'`), `class`. Tiers (grid width, fixed): `sm` 480 · `md` 640 · `lg` 1000 · `xl` 1280px; a missing tier inherits the one below. |
| `<StandardLayout>` | Full page layout wrapper |
| `<AppShell>` | App frame for SPAs / Capacitor apps. Props: `items: AppShellItem[]` (`{label, href, icon, badge?}`, one list for both navs), `groupLabel`, `fill` (`true` = 100dvh; `false` in a preview), snippets `brand`, `sidebarFooter`, `children`. Sidebar when the shell is ≥ 1000px wide (container query), bottom tab bar (`NavbarMobile`) below. Handles every `safe-area-inset-*`: do not pad `body` for them. Active link = current page or a sub-page (`isActivePath`). |
| `<PageHeader>` | Sticky screen header. Props: `title`, `back` (href string, or `true` = `history.back()`), `backLabel` (`'Retour'`), `sticky` (`true`, sits under the status bar), snippet `actions`. |

---

## Using the library in a client project (registry)

**Model:** components are **copied** into the client project by the shadcn-svelte CLI, from the
registry published at `https://guillaumegiordano.github.io/my-components/r/`. The copied code
belongs to the client: no dependency on this repo, no forced updates. Only the components the
project uses are copied, with their helpers and npm dependencies.

Item names = component folders (`button`, `select`, `date-picker`…), helpers (`id`, `calendar`,
`theme`, `theme-studio`, `toast`), `tokens`, palettes (`palette-<id>`) and styles (`style-<id>`). Full list:
`https://guillaumegiordano.github.io/my-components/r/index.json`.

### 1. `components.json` at the project root

Tells the CLI where to copy files. Write it by hand — do **not** run `shadcn-svelte init`, which
overwrites the CSS with the shadcn theme. Keep `registry` on the official URL: with a custom URL the
CLI looks for shadcn style folders and fails; our items are always added by full URL.

SvelteKit 3 (`#lib` aliases, `sv create` default; CSS in `src/routes/layout.css`):
```json
{
	"$schema": "https://shadcn-svelte.com/schema.json",
	"tailwind": { "css": "src/routes/layout.css", "baseColor": "neutral" },
	"aliases": {
		"lib": "#lib",
		"components": "#lib/components",
		"ui": "#lib/components/ui",
		"utils": "#lib/utils",
		"hooks": "#lib/hooks"
	},
	"typescript": true,
	"registry": "https://shadcn-svelte.com/registry"
}
```
SvelteKit 2: same file with `$lib` instead of `#lib`, and `"css": "src/app.css"`. If the CLI says
the alias is not in `tsconfig.json`, run `pnpm exec svelte-kit sync` first.

### 2. Add the base items, then the components the project needs
```bash
R=https://guillaumegiordano.github.io/my-components/r
pnpm dlx shadcn-svelte@latest add $R/tokens.json $R/theme.json $R/toaster.json $R/theme-toggle.json
pnpm dlx shadcn-svelte@latest add $R/palette-ember.json $R/style-minimal.json   # optional — omit = blue, flat
pnpm dlx shadcn-svelte@latest add $R/input.json $R/select.json $R/modal.json   # …as needed
```
Registry dependencies follow automatically (`select` brings `id` and `tokens`, `theme-toggle`
brings `button` and `theme`…). Re-run `add` with `--overwrite` to take a newer version of an item,
then review the `git diff` (it replaces local edits).

### 3. Global CSS (`src/routes/layout.css` on Kit 3, `src/app.css` on Kit 2)
```css
@import 'tailwindcss';
@import '../lib/styles/tokens.css';          /* base + BLUE by default ('./lib/…' from src/app.css) */
@import '../lib/styles/palettes/ember.css';  /* optional — ONE palette: the colors */
@import '../lib/styles/styles/minimal.css';  /* optional — ONE style: shapes, shadows, fonts, surfaces */

@custom-variant dark (&:where(.dark, .dark *));

html {
	font-family: var(--font-sans);
	background-color: var(--bg-base);
	color: var(--text-base);
}
```
The `html` rule is required: `tokens.css` only defines variables, so without it the page
background ignores the theme and dark mode. **The look = one palette × one style**: change either
by adding its item and changing its import line (palette first, then style). Any palette goes with
any style. Palettes: `ocean`, `amethyst`, `marble`, `ember`, `crimson`, `gilded`, `blossom`, `graphite`, `olive`, `patina`. Styles: `default`, `minimal`, `maximal`, `neumorphism`, `claymorphism`, `skeuomorphism`, `glassmorphism`,
`liquid-glass`, `spatial`.
The `liquid-glass` style refracts only with `<LiquidGlassFilter />` mounted in the root layout.

### 4. `app.html` — anti-flash script in `<head>` (paste verbatim, dark-mode only)
```html
<script>(function(){var d=document.documentElement,dark;try{var m=localStorage.getItem('theme');if(m)dark=m==='dark';}catch(e){}if(dark==null)dark=matchMedia('(prefers-color-scheme: dark)').matches;if(dark)d.classList.add('dark');})();</script>
```
> Colors need no script — they come from the statically imported theme CSS.

### 5. Root `+layout.svelte`
```svelte
<script lang="ts">
	import './layout.css'; // Kit 3 (Kit 2 imports '../app.css')
	import { onMount } from 'svelte';
	import { theme } from '#lib/theme.svelte.js';
	import { Toaster } from '#lib/components/ui/toaster/index.js';
	import { ThemeToggle } from '#lib/components/ui/theme-toggle/index.js';

	let { children } = $props();
	onMount(() => theme.init()); // light/dark only
</script>

<ThemeToggle />
{@render children()}
<Toaster />
```

### 6. Importing components
One folder per component, imported through its `index.js` **with the extension** (`#lib` aliases
do not guess it):
```ts
import { Button } from '#lib/components/ui/button/index.js';
import { Grid, GridItem } from '#lib/components/ui/grid/index.js';
import { toast } from '#lib/stores/toast.svelte.js';
```
The props tables above are the same; only the import path changes.

> **Runtime theme switching (optional):** to let end-users pick the palette and the style live,
> add `theme-picker` (brings `theme-studio`), call `themeStudio.init({ palette: 'ember', style: 'minimal' })`
> on mount (the ids of your static imports; the studio only overrides what the user picks) and swap the
> anti-flash script for `THEME_STUDIO_INIT_SCRIPT`. This ships every palette and style — most
> apps don't need it.

### Legacy: apps installed with `github:GuillaumeGiordano/my-components`
Older apps still import from `@guillaumeg/ui`, served from the committed `package/` folder. They
keep working until they are migrated to the copied components; `package/` stays in git until then.

---

## Improvement backlog

Gaps met while building consumer apps, to address in the upcoming library overhaul. Each entry
says where it was hit and the workaround used there, so the workaround can be removed once fixed.

### Fixed

- **iOS zoom on form fields** (2026-10-31, Pokémon Binder) — fields used 14px text, iOS zoomed on
  focus in every consumer app. Now `--field-font-size` (rule 5) in Input, Select, Textarea,
  NumberInput, SelectSearch, SelectSearchMulti, TagInput, Chatbot, CommandPalette, Pagination,
  NewsletterSection, ComingSoonSection. **Consumer apps can drop their workaround**
  (`@media (pointer: coarse) { input, select, textarea { font-size: 16px !important } }` in app.css).

### To do

- **`Select` — the empty value is taken by the placeholder.** The default `placeholder`
  (« Sélectionner… ») renders `<option value="" disabled>`, so an « All » option with `value=""`
  never shows as selected. Workaround: `placeholder=""`. Idea: no placeholder when an option has
  the empty value, or an explicit `allowEmpty` / `emptyLabel` prop.
- **`NumberInput` has no `name` prop** — it cannot be posted by a form; consumers add a
  `<input type="hidden">` bound to the value. Idea: render the hidden input when `name` is given,
  like `DatePicker` does.
- **`FileInput` — no `capture` attribute nor change callback.** A « take a photo » button
  (`accept="image/*" capture="environment"`) had to use a hidden raw `<input type="file">`
  triggered by a `Button`. Ideas: `capture` and `onchange(files)` props, or a dedicated
  `CameraButton`.
- **No component for a live camera feed** (`getUserMedia` + `<video>`), e.g. a scanner viewfinder
  with an aiming frame. Pokémon Binder has one in `src/lib/components/scan/ScanViewfinder.svelte`
  that could move here.
- **`Card` is not a link.** Clickable cards are written `<a class="block"><Card hoverable>…</Card></a>`.
  Idea: an `href` prop rendering the card as an `<a>` (like `Button`).
- **`Button` as a card tile** (a whole image tile that opens a menu) needs overrides
  (`addClass="h-auto! w-full flex-col! items-stretch! p-1!"`). Idea: an `unstyled` / `variant="bare"`.
- **`SearchFilters` applies on submit only** (« Filtrer » button), except the drawer bar's `search`
  field (applied while typing, 400 ms) and `toggle` switch (at once).
- **`Tabs` and the URL** — keeping the active tab in the URL with `replaceState` needs local state:
  `page.url` is not updated by shallow routing, so the active tab must not be derived from it.
  Idea: a `param` prop (e.g. `param="onglet"`) handling the URL sync inside `Tabs`.

## Publishing workflow

The registry is published by the GitHub Pages workflow on every merge to `main` — nothing to run.

Legacy `package/` (only while older apps still install the library from GitHub):
```bash
pnpm package
npm version patch      # bumps the version and tags; installs nothing
git push origin main --tags
```
Those apps then run `pnpm update @guillaumeg/ui`.

---

## Commands

```bash
pnpm dev              # Showcase app (localhost:5173)
pnpm check            # TypeScript check
pnpm generate:themes  # Regenerate the palette and style CSS (fails on a contrast error)
pnpm package          # Build library → /package (runs generate:themes first)
pnpm registry:build   # Generate registry.json, then build the registry → static/r
```

> **Registry:** `registry.json` is generated by `scripts/generate-registry.ts` — never edit it by
> hand. It detects npm and registry dependencies from the imports and fails on imports that would
> break in a client project (rule 7). A new component folder needs a category in
> `scripts/registry-categories.json`. Every push to `main` publishes the registry on GitHub Pages
> (`.github/workflows/registry.yml`): `https://guillaumegiordano.github.io/my-components/r/<item>.json`.

> To add/edit a palette or a style: change `src/lib/themes/palettes.ts` (`PALETTES`: main, second,
> accent — the 60-30-10 rule) or `src/lib/themes/styles.ts` (`STYLES`), then `pnpm generate:themes`.
> The CSS files in `src/lib/styles/palettes/` and `src/lib/styles/styles/` are generated — never
> edit them by hand.
