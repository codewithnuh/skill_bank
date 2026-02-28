import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

// ─── GET /api/matches ─────────────────────────────────────────────────────────
// Returns only MUTUAL matches — users who need what you offer AND offer what you need
export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const currentUser = await db.user.findUnique({
    where: { clerkId },
    include: { skillsOffered: true, skillsNeeded: true },
  });
  if (!currentUser) return errorResponse("User not found", 404);

  const myOfferedIds = currentUser.skillsOffered.map((s) => s.skillId);
  const myNeededIds = currentUser.skillsNeeded.map((s) => s.skillId);

  // Return empty if user hasn't set up skills yet
  if (myOfferedIds.length === 0 || myNeededIds.length === 0) {
    return successResponse([]);
  }

  // Find users where:
  // 1. They need at least one skill I offer
  // 2. They offer at least one skill I need
  const matches = await db.user.findMany({
    where: {
      AND: [
        { id: { not: currentUser.id } },
        { isActive: true },
        { skillsNeeded: { some: { skillId: { in: myOfferedIds } } } },
        { skillsOffered: { some: { skillId: { in: myNeededIds } } } },
      ],
    },
    include: {
      skillsOffered: { include: { skill: true } },
      skillsNeeded: { include: { skill: true } },
      reviewsReceived: { select: { rating: true } },
    },
  });

  // Enrich with match score and rating
  const enriched = matches.map((user) => {
    const theirOfferedIds = user.skillsOffered.map((s) => s.skillId);
    const theirNeededIds = user.skillsNeeded.map((s) => s.skillId);

    // Skills that overlap — what makes this a match
    const matchingOffered = user.skillsOffered.filter((s) =>
      myNeededIds.includes(s.skillId),
    );
    const matchingNeeded = user.skillsNeeded.filter((s) =>
      myOfferedIds.includes(s.skillId),
    );

    const matchScore = matchingOffered.length + matchingNeeded.length;

    const avgRating =
      user.reviewsReceived.length > 0
        ? user.reviewsReceived.reduce((a, b) => a + b.rating, 0) /
          user.reviewsReceived.length
        : null;

    const { reviewsReceived, ...rest } = user;
    return {
      ...rest,
      avgRating,
      matchScore,
      matchingOffered, // their skills I need
      matchingNeeded, // my skills they need
    };
  });

  // Sort by matchScore descending then rating
  enriched.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return (b.avgRating ?? 0) - (a.avgRating ?? 0);
  });

  return successResponse(enriched);
}
