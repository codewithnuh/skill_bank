// All shared types for the onboarding flow.
// Keep types here so any file can import them without circular dependencies.

export type Skill = {
  id: string;
  name: string;
  category: string;
  icon: string;
  description?: string;
};

export type UserProfile = {
  id: string;
  bio: string | null;
  neighborhood: string | null;
  city: string | null;
  zipCode: string | null;
  skillsOffered: { skillId: string }[];
  skillsNeeded: { skillId: string }[];
};

// The form data for step 1
export type ProfileFormData = {
  bio: string;
  neighborhood: string;
  city: string;
  zipCode: string;
};

// Which step the user is on.
// We derive this from their saved data, not from local state.
export type OnboardingStep = 1 | 2 | 3;

// Color theme passed into SkillGrid so it works for both step 2 (green) and step 3 (orange)
export type SkillGridTheme = {
  accent: string; // Tailwind bg class  e.g. "bg-green-700"
  accentLight: string; // Tailwind bg class  e.g. "bg-green-50"
  accentBorder: string; // Tailwind border    e.g. "border-green-700"
  accentText: string; // Tailwind text      e.g. "text-green-900"
};
