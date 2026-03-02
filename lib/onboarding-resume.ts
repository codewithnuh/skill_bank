// Figures out which step the user should resume from based on their saved data.
//
// Logic:
//   Step 1 → user has no neighborhood set yet
//   Step 2 → user has profile info but no offered skills
//   Step 3 → user has offered skills but no needed skills
//   Done   → user has everything, redirect to /feed

import type { UserProfile, OnboardingStep } from "@/types/onboarding";

export function getResumeStep(profile: UserProfile | null): OnboardingStep {
  if (!profile) return 1;

  const hasProfileInfo = Boolean(
    profile.neighborhood && profile.city && profile.zipCode,
  );
  const hasOfferedSkills = profile.skillsOffered.length > 0;
  const hasNeededSkills = profile.skillsNeeded.length > 0;

  if (!hasProfileInfo) return 1;
  if (!hasOfferedSkills) return 2;
  if (!hasNeededSkills) return 3;

  // All steps done — the page will redirect to /feed
  return 3;
}

export function isOnboardingComplete(profile: UserProfile | null): boolean {
  if (!profile) return false;

  return Boolean(
    profile.neighborhood &&
    profile.city &&
    profile.zipCode &&
    profile.skillsOffered.length > 0 &&
    profile.skillsNeeded.length > 0,
  );
}
