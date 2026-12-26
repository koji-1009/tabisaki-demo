import { useSyncExternalStore } from "react";
import {
	getWishlist,
	getWishlistSnapshot,
	subscribeWishlist,
} from "../services/wishlist.ts";

/** Wishlisted prefecture ids, read from localStorage. Empty while server-rendering and hydrating. */
export function useWishlist(): string[] {
	const snapshot = useSyncExternalStore(
		subscribeWishlist,
		getWishlistSnapshot,
		() => null,
	);
	return getWishlist(snapshot).items;
}
