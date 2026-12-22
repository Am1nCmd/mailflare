"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * A page's one primary action, moved into the content column's `data-page-action-slot` (placed last in it). When the
 * `page` container is at least 60rem wide (the 3xl column plus the right menu) it sits at the top right and stays
 * there; else it sticks to the bottom right of the content column. Placed by `globals.css`, without measuring.
 * Without a slot it stays where it is written. Rendered by `PageHeader` through `primaryAction`.
 */
export function PagePrimaryAction({ children }: { children: ReactNode }) {
	// undefined until the slot has been looked for.
	const [slot, setSlot] = useState<Element | null>();
	useLayoutEffect(() => setSlot(document.querySelector("[data-page-action-slot]")), []);

	if (slot === undefined) return null;
	const action = <div className="page-primary-action flex items-center gap-2">{children}</div>;
	return slot ? createPortal(action, slot) : action;
}
