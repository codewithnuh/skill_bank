"use client";

// Onboarding page — walks users through 3 steps to set up their profile.
//
// Step 1: Enter neighborhood, city, zip, bio  → PATCH /api/users/profile
// Step 2: Pick skills to offer (up to 5)      → POST  /api/users/skills/offered
// Step 3: Pick skills to learn (up to 5)      → POST  /api/users/skills/needed
//         → redirect to /feed
//
// KEY FEATURE: On page load we check what the user already saved so they
// resume at the right step if they refresh or come back later.

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

import { useUserProfile } from "@/hooks/useOnboardingHook";
import { getResumeStep, isOnboardingComplete } from "@/lib/onboarding-resume";
import {
  saveProfile,
  saveOfferedSkills,
  saveNeededSkills,
} from "@/lib/onboarding-api";

import OnboardingLayout from "@/components/onboarding/OnboardingLayout";
import StepOne from "@/components/onboarding/StepOne";
import StepTwo from "@/components/onboarding/StepTwo";
import StepThree from "@/components/onboarding/StepThree";

import type { ProfileFormData, OnboardingStep } from "@/types/onboarding";

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useUser();

  // Load saved profile to figure out which step to resume from
  const { profile: savedProfile, isLoading: profileLoading } = useUserProfile();

  const [step, setStep] = useState<OnboardingStep>(1);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form data for each step (pre-filled from saved profile on load)
  const [profileForm, setProfileForm] = useState<ProfileFormData>({
    bio: "",
    neighborhood: "",
    city: "",
    zipCode: "",
  });
  const [offeredSkills, setOfferedSkills] = useState<string[]>([]);
  const [neededSkills, setNeededSkills] = useState<string[]>([]);

  // ── Resume: runs once the saved profile loads ─────────────────────────────
  useEffect(() => {
    if (profileLoading || !savedProfile) return;

    // Already finished onboarding → go straight to the feed
    if (isOnboardingComplete(savedProfile)) {
      router.replace("/feed");
      return;
    }

    // Jump to whatever step they left off at
    setStep(getResumeStep(savedProfile));

    // Pre-fill the forms so the user doesn't re-enter saved data
    setProfileForm({
      bio: savedProfile.bio ?? "",
      neighborhood: savedProfile.neighborhood ?? "",
      city: savedProfile.city ?? "",
      zipCode: savedProfile.zipCode ?? "",
    });
    setOfferedSkills(savedProfile.skillsOffered.map((s) => s.skillId));
    setNeededSkills(savedProfile.skillsNeeded.map((s) => s.skillId));
  }, [savedProfile, profileLoading, router]);

  // ── Step navigation ───────────────────────────────────────────────────────
  function goToStep(n: OnboardingStep) {
    setError(null);
    setStep(n);
  }

  // ── Step 1 submit: save profile info ─────────────────────────────────────
  async function handleStep1Submit() {
    if (
      !profileForm.neighborhood.trim() ||
      !profileForm.city.trim() ||
      !profileForm.zipCode.trim()
    ) {
      setError("Neighborhood, city, and zip code are required.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await saveProfile(profileForm);
      goToStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Step 2 submit: save offered skills ────────────────────────────────────
  async function handleStep2Submit() {
    if (offeredSkills.length === 0) {
      setError("Please select at least one skill you can offer.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await saveOfferedSkills(offeredSkills);
      goToStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save skills.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Step 3 submit: save needed skills then go to feed ────────────────────
  async function handleStep3Submit() {
    if (neededSkills.length === 0) {
      setError("Please select at least one skill you want to learn.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await saveNeededSkills(neededSkills);
      router.push("/feed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save skills.");
      setIsSubmitting(false);
    }
  }

  // Show a spinner while we check which step to resume from
  if (profileLoading) {
    return <OnboardingLoadingScreen />;
  }

  return (
    <OnboardingLayout step={step} totalSteps={3}>
      {step === 1 && (
        <StepOne
          user={user}
          profileForm={profileForm}
          onChange={setProfileForm}
          onSubmit={handleStep1Submit}
          isSubmitting={isSubmitting}
          error={error}
        />
      )}

      {step === 2 && (
        <StepTwo
          selectedSkills={offeredSkills}
          onChange={setOfferedSkills}
          onSubmit={handleStep2Submit}
          onBack={() => goToStep(1)}
          isSubmitting={isSubmitting}
          error={error}
        />
      )}

      {step === 3 && (
        <StepThree
          selectedSkills={neededSkills}
          onChange={setNeededSkills}
          onSubmit={handleStep3Submit}
          onBack={() => goToStep(2)}
          isSubmitting={isSubmitting}
          error={error}
        />
      )}
    </OnboardingLayout>
  );
}

// Shown while we check the user's saved progress
function OnboardingLoadingScreen() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-600 rounded-full animate-spin" />
        <p className="text-sm text-stone-500">Loading your profile...</p>
      </div>
    </div>
  );
}
