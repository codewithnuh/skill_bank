// Step 2: Pick up to 5 skills the user can offer to neighbors.
// Uses the green theme. SkillGrid handles all the selection logic.

import SkillOne from "./SkillOne";
import { ErrorBanner, BackButton, Spinner } from "./ui";
import type { SkillGridTheme } from "@/types/onboarding";

// Green theme — represents "giving" / offering skills
const GREEN_THEME: SkillGridTheme = {
  accent: "bg-green-700",
  accentLight: "bg-green-50",
  accentBorder: "border-green-700",
  accentText: "text-green-900",
};

interface Props {
  selectedSkills: string[];
  onChange: (ids: string[]) => void;
  onSubmit: () => void;
  onBack: () => void;
  isSubmitting: boolean;
  error: string | null;
}

export default function StepTwo({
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
      <p className="text-sm text-stone-600 bg-green-50 border border-green-200 rounded-xl p-3.5">
        💡 Choose skills you're comfortable sharing with neighbors. You can add
        more after setup. Pick up to <strong>5</strong>.
      </p>

      {/* Skill selector — SWR caches the skills list so this is instant */}
      <SkillOne
        selected={selectedSkills}
        onChange={onChange}
        theme={GREEN_THEME}
        maxSelect={5}
      />

      <ErrorBanner message={error} />

      {/* Back + submit buttons side by side */}
      <div className="flex gap-3">
        <BackButton onClick={onBack} />

        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting || selectedSkills.length === 0}
          className="
            flex-[2] py-3.5 rounded-xl font-semibold text-white text-sm
            bg-green-700 hover:bg-green-800
            disabled:opacity-50 disabled:cursor-not-allowed
            active:scale-[0.98] transition-all duration-150
            flex items-center justify-center gap-2
          "
        >
          {isSubmitting ? (
            <>
              <Spinner /> Saving...
            </>
          ) : selectedSkills.length === 0 ? (
            "Pick at least one skill"
          ) : (
            `I offer ${selectedSkills.length} skill${selectedSkills.length > 1 ? "s" : ""} →`
          )}
        </button>
      </div>
    </div>
  );
}
