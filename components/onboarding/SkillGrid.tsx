"use client";

import { useState, useEffect } from "react";

export type Skill = {
  id: string;
  name: string;
  category: string;
  icon: string;
  description?: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  ALL: "All",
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
  selected: string[];
  onChange: (ids: string[]) => void;
  accentColor: string; // tailwind bg class e.g. "bg-[#2E7D32]"
  accentLight: string; // tailwind bg class e.g. "bg-[#E8F5E9]"
  accentBorder: string; // tailwind border class
  accentText: string; // tailwind text class
  maxSelect?: number;
}

export default function SkillGrid({
  selected,
  onChange,
  accentColor,
  accentLight,
  accentBorder,
  accentText,
  maxSelect = 5,
}: Props) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActive] = useState("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.json())
      .then((d) => {
        setSkills(d.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      if (selected.length >= maxSelect) return;
      onChange([...selected, id]);
    }
  }

  const categories = [
    "ALL",
    ...Array.from(new Set(skills.map((s) => s.category))),
  ];

  const filtered = skills.filter((s) => {
    const matchCat = activeCategory === "ALL" || s.category === activeCategory;
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">
          🔍
        </span>
        <input
          type="text"
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="
            w-full pl-9 pr-4 py-2.5 rounded-xl border-2 border-stone-200
            bg-stone-50 text-stone-800 placeholder-stone-400 text-sm
            focus:outline-none focus:border-stone-400 transition-colors
          "
        />
      </div>

      {/* Category pills */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            className={`
              px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200
              ${
                activeCategory === cat
                  ? `${accentColor} text-white shadow-md`
                  : "bg-stone-100 text-stone-500 hover:bg-stone-200"
              }
            `}
          >
            {CATEGORY_LABELS[cat] || cat}
          </button>
        ))}
      </div>

      {/* Skills grid */}
      {loading ? (
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-2xl bg-stone-100 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 max-h-[320px] overflow-y-auto pr-1 custom-scroll">
          {filtered.map((skill) => {
            const isSelected = selected.includes(skill.id);
            const isDisabled = !isSelected && selected.length >= maxSelect;
            return (
              <button
                key={skill.id}
                onClick={() => toggle(skill.id)}
                disabled={isDisabled}
                className={`
                  relative flex flex-col items-center justify-center gap-1.5
                  p-3 rounded-2xl border-2 text-center
                  transition-all duration-200 group
                  ${
                    isSelected
                      ? `${accentLight} ${accentBorder} shadow-md scale-[1.02]`
                      : isDisabled
                        ? "bg-stone-50 border-stone-100 opacity-40 cursor-not-allowed"
                        : "bg-white border-stone-100 hover:border-stone-300 hover:shadow-sm cursor-pointer"
                  }
                `}
              >
                {isSelected && (
                  <div
                    className={`
                    absolute top-1.5 right-1.5 w-4 h-4 rounded-full
                    ${accentColor} flex items-center justify-center
                  `}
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
                  </div>
                )}
                <span className="text-2xl leading-none">{skill.icon}</span>
                <span
                  className={`text-xs font-semibold leading-tight ${isSelected ? accentText : "text-stone-600"}`}
                >
                  {skill.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected count */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex gap-1.5 flex-wrap">
          {selected.map((id) => {
            const skill = skills.find((s) => s.id === id);
            if (!skill) return null;
            return (
              <span
                key={id}
                className={`
                  inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold
                  ${accentLight} ${accentText} ${accentBorder} border
                `}
              >
                {skill.icon} {skill.name}
                <button
                  onClick={() => toggle(id)}
                  className="ml-0.5 hover:opacity-70 transition-opacity"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
        <span
          className={`text-xs font-bold shrink-0 ml-2 ${selected.length >= maxSelect ? "text-orange-500" : "text-stone-400"}`}
        >
          {selected.length}/{maxSelect}
        </span>
      </div>
    </div>
  );
}
