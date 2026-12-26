/**
 * Wishlist service — localStorage persistence for demo.
 *
 * In a production app, this would be backed by a server API.
 * localStorage is the appropriate canonical source for a client-only demo.
 * Readers re-read it whenever subscribeWishlist() reports a change.
 */

import type { Wishlist } from "../types/index.ts";

const STORAGE_KEY = "tabisaki_wishlist";
const CHANGE_EVENT = "wishlist-change";

function parse(raw: string | null): Wishlist {
	try {
		const parsed = raw ? JSON.parse(raw) : null;
		if (Array.isArray(parsed?.items)) return parsed;
	} catch {
		// Unreadable storage counts as an empty list
	}
	return { items: [], updatedAt: new Date().toISOString() };
}

function save(items: string[]): void {
	const wishlist: Wishlist = { items, updatedAt: new Date().toISOString() };
	localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));
	window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** The stored string itself: equal strings mean an unchanged list. */
export function getWishlistSnapshot(): string | null {
	try {
		return localStorage.getItem(STORAGE_KEY);
	} catch {
		return null;
	}
}

export function getWishlist(snapshot = getWishlistSnapshot()): Wishlist {
	return parse(snapshot);
}

export function addToWishlist(id: string): void {
	const { items } = getWishlist();
	if (!items.includes(id)) save([...items, id]);
}

export function removeFromWishlist(id: string): void {
	save(getWishlist().items.filter((item) => item !== id));
}

/**
 * Same tab: "wishlist-change". Other tabs: "storage".
 * Page restored from the back/forward cache: "pageshow".
 */
export function subscribeWishlist(onChange: () => void): () => void {
	const events = [CHANGE_EVENT, "storage", "pageshow"];
	for (const event of events) window.addEventListener(event, onChange);
	return () => {
		for (const event of events) window.removeEventListener(event, onChange);
	};
}
