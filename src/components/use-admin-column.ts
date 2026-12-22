"use client";

import { useEffect, useState } from "react";

// Room a menu on the right needs, and the usual space at the side of a page, in pixels.
const RIGHT_MENU_SPACE = 224;
const PAGE_SPACE = 32;
// The content column's `max-w-3xl`.
const CONTENT_WIDTH = 768;
// The `page` container width from which `globals.css` fixes the primary action at the top right (60rem).
const TWO_COLUMNS_WIDTH = 960;

/**
 * Places the page content and the header search. When there is room, every two-column page is centred the same way,
 * between the left menu and the wider of a right menu's room and the header buttons, so the left edge does not move
 * between pages. The content is never made narrower for that: short of room, it keeps only the same space as on the
 * left from what really sits on the right (the Updates menu, or the primary action once it is at the top right). The
 * search starts at the content's edge and ends before the header buttons. Returns the CSS variables to put on an
 * element that contains both: `--search-start` and `--main-pad`.
 */
export function useAdminColumn(column: HTMLElement | null, main: HTMLElement | null, actions: HTMLElement | null, hasRightMenu: boolean) {
	const [space, setSpace] = useState<{ searchStart: number; mainPad: number } | null>(null);

	useEffect(() => {
		if (!column || !main || !actions) return;
		const wide = window.matchMedia("(min-width: 1024px)");
		function measure() {
			const room = main!.clientWidth - parseFloat(getComputedStyle(main!).paddingInlineStart) - CONTENT_WIDTH;
			const rtl = getComputedStyle(column!).direction === "rtl";
			const outer = column!.getBoundingClientRect();
			const inner = main!.getBoundingClientRect();
			// How far something reaches in from the end of the column.
			const reach = (element: Element) => {
				const box = element.getBoundingClientRect();
				return rtl ? box.right - outer.left : outer.right - box.left;
			};
			const beside = (rtl ? inner.left - outer.left : outer.right - inner.right) + main!.offsetWidth - main!.clientWidth;
			// The Updates menu shows from the `lg` screen width, before other pages have two columns.
			const twoColumns = main!.parentElement!.clientWidth >= TWO_COLUMNS_WIDTH || (hasRightMenu && wide.matches);
			// The page starts with `PAGE_SPACE`, so it ends with as much to stay centred.
			const centred = twoColumns ? Math.max(beside + RIGHT_MENU_SPACE, reach(actions!)) + PAGE_SPACE - beside : PAGE_SPACE;
			const action = main!.querySelector(".page-primary-action");
			// The least space the end of the page needs so nothing covers the content.
			const least = Math.max(
				PAGE_SPACE,
				hasRightMenu && wide.matches ? RIGHT_MENU_SPACE : 0,
				action && getComputedStyle(action).position === "fixed" ? reach(action) + PAGE_SPACE - beside : 0,
			);
			const mainPad = Math.max(least, Math.min(centred, room));
			const searchStart = Math.max(0, (room - mainPad) / 2);
			setSpace((current) => (current?.searchStart === searchStart && current.mainPad === mainPad ? current : { searchStart, mainPad }));
		}
		measure();
		const observer = new ResizeObserver(measure);
		for (const element of [column, main, actions]) observer.observe(element);
		// The primary action is moved in after the page draws.
		const added = new MutationObserver(measure);
		added.observe(main, { childList: true, subtree: true });
		wide.addEventListener("change", measure);
		return () => {
			observer.disconnect();
			added.disconnect();
			wide.removeEventListener("change", measure);
		};
	}, [column, main, actions, hasRightMenu]);

	return space ? ({ "--search-start": `${space.searchStart}px`, "--main-pad": `${space.mainPad}px` } as React.CSSProperties) : undefined;
}
