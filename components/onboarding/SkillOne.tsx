// Reusable skill picker grid used in both Step 2 and Step 3.
//
// Features:
//   - Search input to filter by name
//   - Category filter pills
//   - Tap a skill tile to select/deselect
//   - Shows selected chips below the grid with an × to remove
//   - Enforces maxSelect limit
//
// Skills are fetched via SWR (useSkills hook).
// Because SWR caches the result, the second call (in step 3) is instant.

import { useState } from "react";
import { useSkills } from "@/hooks/useOnboardingHook";
import type { Skill, SkillGridTheme } from "@/types/onboarding";

// Human-readable labels for the category filter
const CATEGORY_LABELS: Record<string, string> = {
  HOME_GARDEN: "🏡 Home",
  TECH: "💻 Tech",
  EDUCATION: "📚 Education",
  CREATIVE: "🎨 Creative",
  FOOD: "🍳 Food",
  WELLNESS: "🧘 Wellness",
  TRANSPORT: "🚗 Transport",
  PET_CARE: "🐾 Pets",
};

interface Props {
  selected: string[]; // array of skillIds currently selected
  onChange: (ids: string[]) => void;
  theme: SkillGridTheme; // colors differ between step 2 (green) and step 3 (orange)
  maxSelect?: number;
}

export default function SkillOne({
  selected,
  onChange,
  theme,
  maxSelect = 5,
}: Props) {
  const { skills, isLoading, error } = useSkills();

  const [activeCategory, setActiveCategory] = useState("ALL");
  const [search, setSearch] = useState("");

  // ── Filter logic ──────────────────────────────────────────────────────────
  const categories = [
    "ALL",
    ...Array.from(new Set(skills.map((s) => s.category))),
  ];

  const visibleSkills = skills.filter((skill) => {
    const matchesCategory =
      activeCategory === "ALL" || skill.category === activeCategory;
    const matchesSearch = skill.name
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // ── Toggle a skill on/off ─────────────────────────────────────────────────
  function toggleSkill(skillId: string) {
    if (selected.includes(skillId)) {
      onChange(selected.filter((id) => id !== skillId));
    } else {
      if (selected.length >= maxSelect) return; // already at limit
      onChange([...selected, skillId]);
    }
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="py-10 text-center">
        <p className="text-stone-500 text-sm">
          😕 Could not load skills — {error}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Search */}
      <input
        type="search"
        placeholder="Search skills..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="
          w-full px-4 py-2.5 rounded-xl border border-stone-200
          bg-stone-50 text-stone-800 placeholder-stone-400 text-sm
          focus:outline-none focus:border-stone-400
          transition-colors duration-150
        "
      />

      {/* Category filter pills */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`
              px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150
              ${
                activeCategory === cat
                  ? `${theme.accent} text-white shadow-sm`
                  : "bg-stone-100 text-stone-500 hover:bg-stone-200"
              }
            `}
          >
            {cat === "ALL" ? "All" : (CATEGORY_LABELS[cat] ?? cat)}
          </button>
        ))}
      </div>

      {/* Skills grid */}
      {isLoading ? (
        <SkillGridSkeleton />
      ) : visibleSkills.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-400">
          No skills match {search}
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 max-h-[280px] overflow-y-auto pr-0.5">
          {visibleSkills.map((skill) => (
            <SkillTile
              key={skill.id}
              skill={skill}
              isSelected={selected.includes(skill.id)}
              isDisabled={
                !selected.includes(skill.id) && selected.length >= maxSelect
              }
              theme={theme}
              onToggle={toggleSkill}
            />
          ))}
        </div>
      )}

      {/* Selected chips row + counter */}
      <SelectedChips
        selected={selected}
        skills={skills}
        maxSelect={maxSelect}
        theme={theme}
        onRemove={toggleSkill}
      />
    </div>
  );
}

// ─── Individual skill tile ────────────────────────────────────────────────────

function SkillTile({
  skill,
  isSelected,
  isDisabled,
  theme,
  onToggle,
}: {
  skill: Skill;
  isSelected: boolean;
  isDisabled: boolean;
  theme: SkillGridTheme;
  onToggle: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(skill.id)}
      disabled={isDisabled}
      aria-pressed={isSelected}
      className={`
        relative flex flex-col items-center justify-center gap-1.5
        p-3 rounded-xl border text-center
        transition-all duration-150
        ${
          isSelected
            ? `${theme.accentLight} ${theme.accentBorder} shadow-sm scale-[1.02]`
            : isDisabled
              ? "bg-stone-50 border-stone-100 opacity-40 cursor-not-allowed"
              : "bg-white border-stone-200 hover:border-stone-300 hover:shadow-sm"
        }
      `}
    >
      {/* Green checkmark badge when selected */}
      {isSelected && (
        <span
          className={`absolute top-1.5 right-1.5 w-4 h-4 rounded-full ${theme.accent} flex items-center justify-center`}
        >
          <svg
            className="w-2.5 h-2.5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </span>
      )}

      <span className="text-2xl">{skill.icon}</span>
      <span
        className={`text-xs font-semibold leading-tight ${isSelected ? theme.accentText : "text-stone-600"}`}
      >
        {skill.name}
      </span>
    </button>
  );
}

// ─── Selected chips shown below the grid ─────────────────────────────────────

function SelectedChips({
  selected,
  skills,
  maxSelect,
  theme,
  onRemove,
}: {
  selected: string[];
  skills: Skill[];
  maxSelect: number;
  theme: SkillGridTheme;
  onRemove: (id: string) => void;
}) {
  // Map ids back to full skill objects (some may not be loaded yet, so filter)
  const selectedSkills = selected
    .map((id) => skills.find((s) => s.id === id))
    .filter(Boolean) as Skill[];

  return (
    <div className="flex items-center justify-between gap-2 min-h-[28px]">
      <div className="flex gap-1.5 flex-wrap flex-1">
        {selectedSkills.map((skill) => (
          <span
            key={skill.id}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${theme.accentLight} ${theme.accentText} ${theme.accentBorder}`}
          >
            {skill.icon} {skill.name}
            <button
              type="button"
              onClick={() => onRemove(skill.id)}
              aria-label={`Remove ${skill.name}`}
              className="ml-0.5 hover:opacity-60 transition-opacity"
            >
              ×
            </button>
          </span>
        ))}
      </div>

      {/* X / max counter — turns orange when at limit */}
      <span
        className={`text-xs font-bold shrink-0 ${selected.length >= maxSelect ? "text-orange-500" : "text-stone-400"}`}
      >
        {selected.length} / {maxSelect}
      </span>
    </div>
  );
}

// ─── Skeleton shown while skills are loading ──────────────────────────────────

function SkillGridSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          className="h-[76px] rounded-xl bg-stone-100 animate-pulse"
        />
      ))}
    </div>
  );
}
