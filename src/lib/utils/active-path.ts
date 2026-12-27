/**
 * Whether a navigation link points at the current page or one of its sub-pages.
 * `/copro` is active on `/copro` and `/copro/budget`, never on `/coproprietaires`.
 * The root `/` is only active on itself.
 */
export function isActivePath(pathname: string, href: string): boolean {
	if (href === '/') return pathname === '/';
	const base = href.replace(/\/+$/, '');
	return pathname === base || pathname.startsWith(`${base}/`);
}
