import ErrorBoundary from "../shared/ErrorBoundary";
import OnboardingWizard from "./OnboardingWizard";

export default function OnboardingPage() {
	return (
		<ErrorBoundary>
			<OnboardingWizard />
		</ErrorBoundary>
	);
}
