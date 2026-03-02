// Wraps all onboarding steps with:
//   - A branded header
//   - A step progress indicator
//   - A white card that holds the step content
//
// Kept simple. No complex animation state.
// The background shifts per step so the user feels forward momentum.

import React from "react";

const STEPS = [
  { label: "Your Story", emoji: "👋" },
  { label: "Your Gifts", emoji: "🌱" },
  { label: "Your Wishes", emoji: "✨" },
];

// Background color per step
const STEP_BG: Record<number, string> = {
  1: "from-amber-50 to-stone-100",
  2: "from-green-50 to-emerald-100",
  3: "from-orange-50 to-amber-100",
};

// Accent color per step (progress bar + active dot)
const STEP_ACCENT: Record<number, string> = {
  1: "bg-stone-700",
  2: "bg-green-700",
  3: "bg-orange-600",
};

interface Props {
  step: number;
  totalSteps: number;
  children: React.ReactNode;
}

export default function OnboardingLayout({
  step,
  totalSteps,
  children,
}: Props) {
  const bg = STEP_BG[step] ?? STEP_BG[1];
  const accent = STEP_ACCENT[step] ?? STEP_ACCENT[1];

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${bg} transition-colors duration-500`}
    >
      <div className="min-h-screen flex flex-col">
        {/* ── Top header ─────────────────────────────────────────────────── */}
        <header className="flex items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏘️</span>
            <span className="text-lg font-bold text-stone-800">SkillBank</span>
          </div>
          <span className="text-xs text-stone-400 font-medium uppercase tracking-widest">
            Step {step} of {totalSteps}
          </span>
        </header>

        {/* ── Step progress dots ──────────────────────────────────────────── */}
        <StepProgress step={step} totalSteps={totalSteps} accent={accent} />

        {/* ── Main card ───────────────────────────────────────────────────── */}
        <main className="flex-1 flex items-start justify-center px-4 pb-16 pt-2">
          <div className="w-full max-w-xl">
            {/* Step emoji + title sits above the card */}
            <div className="text-center mb-5">
              <div className="text-4xl mb-1">{STEPS[step - 1]?.emoji}</div>
              <h1 className="text-2xl font-bold text-stone-800">
                {STEPS[step - 1]?.label}
              </h1>
            </div>

            {/* Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              {/* Thin progress bar at the top of the card */}
              <div
                className={`h-1 ${accent} transition-all duration-500`}
                style={{ width: `${(step / totalSteps) * 100}%` }}
              />
              <div className="p-7">{children}</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// ─── Step progress indicator ──────────────────────────────────────────────────

function StepProgress({
  step,
  totalSteps,
  accent,
}: {
  step: number;
  totalSteps: number;
  accent: string;
}) {
  return (
    <div className="flex items-center justify-center gap-2 pb-4">
      {Array.from({ length: totalSteps }).map((_, i) => {
        const n = i + 1;
        const isCompleted = n < step;
        const isCurrent = n === step;
        const isPending = n > step;

        return (
          <React.Fragment key={n}>
            <div
              className={`
                flex items-center justify-center rounded-full text-xs font-bold transition-all duration-300
                ${isCurrent ? `w-8 h-8 ${accent} text-white shadow-md` : ""}
                ${isCompleted ? `w-7 h-7 ${accent} text-white opacity-60` : ""}
                ${isPending ? "w-6 h-6 bg-stone-200 text-stone-400" : ""}
              `}
            >
              {isCompleted ? "✓" : n}
            </div>

            {/* Connector line between dots */}
            {i < totalSteps - 1 && (
              <div
                className={`h-px w-10 transition-colors duration-300 ${isCompleted ? accent : "bg-stone-200"}`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
