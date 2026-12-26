import { useWishlist } from "../../hooks/useWishlist.ts";
import { addToWishlist, removeFromWishlist } from "../../services/wishlist.ts";
import ErrorBoundary from "./ErrorBoundary";
import styles from "./WishlistButton.module.css";

interface Props {
	prefectureId: string;
}

function ToggleButton({ prefectureId }: Props) {
	const inList = useWishlist().includes(prefectureId);

	return (
		<button
			type="button"
			onClick={() =>
				inList ? removeFromWishlist(prefectureId) : addToWishlist(prefectureId)
			}
			className={inList ? styles.buttonActive : styles.button}
		>
			{inList ? "行きたいリストから外す" : "行きたい！"}
		</button>
	);
}

export default function WishlistButton(props: Props) {
	return (
		<ErrorBoundary>
			<ToggleButton {...props} />
		</ErrorBoundary>
	);
}
