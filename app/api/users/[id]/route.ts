import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

// ─── GET /api/users/[id] ──────────────────────────────────────────────────────
// Returns public profile of any user — also checks if mutual match with viewer
export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const [currentUser, profileUser] = await Promise.all([
    db.user.findUnique({
      where: { clerkId },
      include: {
        skillsOffered: true,
        skillsNeeded: true,
      },
    }),
    db.user.findUnique({
      where: { id: params.id, isActive: true },
      include: {
        skillsOffered: { include: { skill: true } },
        skillsNeeded: { include: { skill: true } },
        badges: { include: { badge: true } },
        reviewsReceived: {
          include: {
            reviewer: { select: { id: true, name: true, photoUrl: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    }),
  ]);

  if (!currentUser) return errorResponse("Current user not found", 404);
  if (!profileUser) return errorResponse("User not found", 404);

  // Check mutual match
  const myOfferedIds = currentUser.skillsOffered.map((s) => s.skillId);
  const myNeededIds = currentUser.skillsNeeded.map((s) => s.skillId);
  const theirOfferedIds = profileUser.skillsOffered.map((s) => s.skillId);
  const theirNeededIds = profileUser.skillsNeeded.map((s) => s.skillId);

  const isMutualMatch =
    myOfferedIds.some((id) => theirNeededIds.includes(id)) &&
    myNeededIds.some((id) => theirOfferedIds.includes(id));

  // Average rating
  const reviews = await db.review.findMany({
    where: { revieweeId: profileUser.id },
    select: { rating: true },
  });
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((a, b) => a + b.rating, 0) / reviews.length
      : null;

  // Completed exchange count
  const completedExchanges = await db.exchange.count({
    where: {
      OR: [{ requesterId: profileUser.id }, { providerId: profileUser.id }],
      status: "COMPLETED",
    },
  });

  return successResponse({
    ...profileUser,
    avgRating,
    completedExchanges,
    isMutualMatch,
  });
}
