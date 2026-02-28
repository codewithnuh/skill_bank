import { auth } from "@clerk/nextjs/server";
import { db } from "./db";

// ─── Get current logged-in user from DB ──────────────────────────────────────
export async function getCurrentUser() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;
  return db.user.findUnique({
    where: { clerkId },
  });
}

// ─── Get current user with full profile ──────────────────────────────────────
export async function getCurrentUserWithProfile() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;
  return db.user.findUnique({
    where: { clerkId },
    include: {
      skillsOffered: { include: { skill: true } },
      skillsNeeded: { include: { skill: true } },
      badges: { include: { badge: true } },
    },
  });
}

// ─── Get any user by their DB id ─────────────────────────────────────────────
export async function getUserById(id: string) {
  return db.user.findUnique({
    where: { id },
    include: {
      skillsOffered: { include: { skill: true } },
      skillsNeeded: { include: { skill: true } },
    },
  });
}

// ─── Get any user by their Clerk id ──────────────────────────────────────────
export async function getUserByClerkId(clerkId: string) {
  return db.user.findUnique({
    where: { clerkId },
  });
}
