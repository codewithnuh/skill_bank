// Step 3: Pick up to 5 skills the user wants help with.
// Same structure as Step 2 but uses the orange theme and different copy.
// Completing this step finishes onboarding and redirects to /feed.

import OnboardingSkillGrid from "./SkillOne";
import { ErrorBanner, BackButton, Spinner } from "./ui";
import type { SkillGridTheme } from "@/types/onboarding";

// Orange theme — represents "wanting" / needing skills
const ORANGE_THEME: SkillGridTheme = {
  accent: "bg-orange-600",
  accentLight: "bg-orange-50",
  accentBorder: "border-orange-600",
  accentText: "text-orange-900",
};

interface Props {
  selectedSkills: string[];
  onChange: (ids: string[]) => void;
  onSubmit: () => void;
  onBack: () => void;
  isSubmitting: boolean;
  error: string | null;
}

export default function StepThree({
  selectedSkills,
  onChange,
  onSubmit,
  onBack,
  isSubmitting,
  error,
}: Props) {
  return (
    <div className="space-y-5">
      {/* Context hint */}
      <p className="text-sm text-stone-600 bg-orange-50 border border-orange-200 rounded-xl p-3.5">
        ✨ What would make your life easier? Neighbors who offer these skills
        will show up first in your feed. Pick up to <strong>5</strong>.
      </p>

      {/* Skill selector — SWR returns cached skills instantly (no second network call) */}
      <OnboardingSkillGrid
        selected={selectedSkills}
        onChange={onChange}
        theme={ORANGE_THEME}
        maxSelect={5}
      />

      <ErrorBanner message={error} />

      <div className="flex gap-3">
        <BackButton onClick={onBack} />

        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting || selectedSkills.length === 0}
          className="
            flex-[2] py-3.5 rounded-xl font-semibold text-white text-sm
            bg-orange-600 hover:bg-orange-700
            disabled:opacity-50 disabled:cursor-not-allowed
            active:scale-[0.98] transition-all duration-150
            flex items-center justify-center gap-2
          "
        >
          {isSubmitting ? (
            <>
              <Spinner /> Finding your matches...
            </>
          ) : selectedSkills.length === 0 ? (
            "Pick at least one skill"
          ) : (
            "Find My Matches ⚡"
          )}
        </button>
      </div>

      <p className="text-center text-xs text-stone-400">
        🔒 Only shared with neighbors you choose to connect with
      </p>
    </div>
  );
}
