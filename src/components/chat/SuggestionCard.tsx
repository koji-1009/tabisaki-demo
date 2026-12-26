import { route } from "../../shared/lib/route.ts";
import styles from "./SuggestionCard.module.css";

interface Props {
	prefectureId: string;
	name: string;
}

export default function SuggestionCard({ prefectureId, name }: Props) {
	return (
		<a href={route(["prefecture", prefectureId])} className={styles.card}>
			<span>{name}</span>
			<span className={styles.arrow}>→</span>
		</a>
	);
}
