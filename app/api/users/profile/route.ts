import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateBody, successResponse, errorResponse } from "@/lib/api";
import { updateProfileSchema } from "@/lib/validations";

// ─── GET /api/users/profile ───────────────────────────────────────────────────
// Returns the full profile of the currently logged-in user
export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const user = await db.user.findUnique({
    where: { clerkId },
    include: {
      skillsOffered: { include: { skill: true } },
      skillsNeeded: { include: { skill: true } },
      badges: { include: { badge: true } },
      _count: {
        select: {
          sentExchanges: true,
          receivedExchanges: true,
          reviewsReceived: true,
        },
      },
    },
  });

  if (!user) return errorResponse("User not found", 404);

  // Compute average rating on the fly
  const reviews = await db.review.findMany({
    where: { revieweeId: user.id },
    select: { rating: true },
  });
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((a, b) => a + b.rating, 0) / reviews.length
      : null;

  return successResponse({ ...user, avgRating });
}

// ─── PATCH /api/users/profile ─────────────────────────────────────────────────
// Update bio, neighborhood, zipCode, city
export async function PATCH(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { data, error } = await validateBody(req, updateProfileSchema);
  if (error) return error;

  const user = await db.user.update({
    where: { clerkId },
    data,
  });

  return successResponse(user);
}
