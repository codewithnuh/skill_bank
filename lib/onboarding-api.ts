// All API calls used during onboarding.
// Each function is a plain async function — easy to read, easy to test.
// They all throw an Error with a readable message on failure.

import type { ProfileFormData, UserProfile } from "@/types/onboarding";

// ─── Shared helper ────────────────────────────────────────────────────────────

async function apiFetch<T>(url: string, options: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  const json = await res.json();

  // 409 = already exists (duplicate skill) — treat as success, not an error
  if (res.status === 409) return json.data;

  if (!res.ok) {
    throw new Error(json.error ?? `Request failed (${res.status})`);
  }

  return json.data;
}

// ─── Get current user profile ─────────────────────────────────────────────────
// Used on page load to figure out which step the user is already on.

export async function fetchUserProfile(): Promise<UserProfile> {
  return apiFetch<UserProfile>("/api/users/profile", { method: "GET" });
}

// ─── Step 1: Save profile info ────────────────────────────────────────────────

export async function saveProfile(data: ProfileFormData): Promise<void> {
  await apiFetch("/api/users/profile", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// ─── Step 2: Save offered skills ──────────────────────────────────────────────
// Sends all skills in parallel. If any fail (other than 409), throws an error.

export async function saveOfferedSkills(skillIds: string[]): Promise<void> {
  const requests = skillIds.map((skillId) =>
    apiFetch("/api/users/skills/offered", {
      method: "POST",
      body: JSON.stringify({ skillId, availability: "FLEXIBLE" }),
    }),
  );

  await Promise.all(requests);
}

// ─── Step 3: Save needed skills ───────────────────────────────────────────────

export async function saveNeededSkills(skillIds: string[]): Promise<void> {
  const requests = skillIds.map((skillId) =>
    apiFetch("/api/users/skills/needed", {
      method: "POST",
      body: JSON.stringify({ skillId }),
    }),
  );

  await Promise.all(requests);
}
