import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateQuery, successResponse, errorResponse } from "@/lib/api";
import { feedQuerySchema } from "@/lib/validations";

// ─── GET /api/feed ────────────────────────────────────────────────────────────
// Returns paginated list of users offering skills
// Marks isMutualMatch = true when viewer and user have complementary skills
export async function GET(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { data: query, error } = validateQuery(searchParams, feedQuerySchema);
  if (error) return error;

  const page = query.page ?? 1;
  const limit = query.limit ?? 12;
  const skip = (page - 1) * limit;

  // Get current user's skills for match detection
  const currentUser = await db.user.findUnique({
    where: { clerkId },
    include: { skillsOffered: true, skillsNeeded: true },
  });
  if (!currentUser) return errorResponse("User not found", 404);

  const myOfferedIds = currentUser.skillsOffered.map((s) => s.skillId);
  const myNeededIds = currentUser.skillsNeeded.map((s) => s.skillId);

  // Build where clause for filtering
  const where = {
    isActive: true,
    id: { not: currentUser.id }, // exclude self
    skillsOffered: {
      some: {
        ...(query.category && { skill: { category: query.category } }),
        ...(query.search && {
          skill: {
            name: { contains: query.search, mode: "insensitive" as const },
          },
        }),
        ...(query.availability && { availability: query.availability }),
      },
    },
  };

  const [users, total] = await Promise.all([
    db.user.findMany({
      where,
      include: {
        skillsOffered: { include: { skill: true } },
        skillsNeeded: { include: { skill: true } },
        reviewsReceived: { select: { rating: true } },
      },
      skip,
      take: limit,
    }),
    db.user.count({ where }),
  ]);

  // Enrich each user with match info + rating
  const enriched = users.map((user) => {
    const avgRating =
      user.reviewsReceived.length > 0
        ? user.reviewsReceived.reduce((a, b) => a + b.rating, 0) /
          user.reviewsReceived.length
        : null;

    const theirOfferedIds = user.skillsOffered.map((s) => s.skillId);
    const theirNeededIds = user.skillsNeeded.map((s) => s.skillId);

    const isMutualMatch =
      myOfferedIds.some((id) => theirNeededIds.includes(id)) &&
      myNeededIds.some((id) => theirOfferedIds.includes(id));

    const { reviewsReceived, ...rest } = user;
    return { ...rest, avgRating, isMutualMatch };
  });

  // Filter by minRating after computing
  const filtered = query.minRating
    ? enriched.filter(
        (u) => u.avgRating !== null && u.avgRating >= query.minRating!,
      )
    : enriched;

  // Sort: mutual matches first, then by rating
  filtered.sort((a, b) => {
    if (a.isMutualMatch && !b.isMutualMatch) return -1;
    if (!a.isMutualMatch && b.isMutualMatch) return 1;
    return (b.avgRating ?? 0) - (a.avgRating ?? 0);
  });

  return successResponse({
    users: filtered,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}
