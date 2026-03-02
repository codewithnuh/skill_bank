// SWR hooks for onboarding data.
//
// Why SWR?
//   - Automatic caching: skills are fetched once and reused across components
//   - No loading flicker when switching between steps
//   - useUserProfile lets us check what the user has already completed
//
// Rule: one hook per data concern. Keep hooks thin — logic goes in the page.

import useSWR from "swr";
import type { Skill, UserProfile } from "@/types/onboarding";

// ─── Base fetcher ─────────────────────────────────────────────────────────────

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const json = await res.json();

  if (!res.ok) throw new Error(json.error ?? "Failed to fetch");

  return json.data;
}

// ─── All skills (master list) ─────────────────────────────────────────────────
// Skills never change during a session, so we cache them for 1 hour.
// Both step 2 and step 3 use this same hook — SWR returns the cached result
// on the second call with zero extra network requests.

export function useSkills() {
  const { data, isLoading, error } = useSWR<Skill[]>("/api/skills", fetcher, {
    revalidateOnFocus: false, // skills don't change, no need to refetch on tab switch
    revalidateOnReconnect: false,
    dedupingInterval: 60 * 60 * 1000, // 1 hour cache
  });

  return {
    skills: data ?? [],
    isLoading,
    error: error?.message ?? null,
  };
}

// ─── Current user's profile ───────────────────────────────────────────────────
// Used on page load to resume the user to the correct step.
// Example: user completed step 1 and 2, refreshes page → starts at step 3.

export function useUserProfile() {
  const { data, isLoading, error } = useSWR<UserProfile>(
    "/api/users/profile",
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );

  return {
    profile: data ?? null,
    isLoading,
    error: error?.message ?? null,
  };
}
