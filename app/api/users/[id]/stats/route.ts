import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

// ─── GET /api/users/[id]/stats ────────────────────────────────────────────────
// Returns computed reputation stats for any user
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);
  const id = (await params).id;
  const user = await db.user.findUnique({
    where: { id, isActive: true },
  });
  if (!user) return errorResponse("User not found", 404);

  const [
    reviews,
    totalCompleted,
    totalDeclined,
    totalCancelled,
    totalAccepted,
  ] = await Promise.all([
    db.review.findMany({
      where: { revieweeId: params.id },
      select: { rating: true },
    }),
    db.exchange.count({
      where: {
        OR: [{ requesterId: params.id }, { providerId: params.id }],
        status: "COMPLETED",
      },
    }),
    db.exchange.count({
      where: { providerId: params.id, status: "DECLINED" },
    }),
    db.exchange.count({
      where: { requesterId: params.id, status: "CANCELLED" },
    }),
    db.exchange.count({
      where: {
        providerId: params.id,
        status: { in: ["ACCEPTED", "COMPLETED"] },
      },
    }),
  ]);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((a, b) => a + b.rating, 0) / reviews.length
      : null;

  const totalExchanges = totalCompleted + totalDeclined + totalCancelled;
  const completionRate =
    totalExchanges > 0
      ? Math.round((totalCompleted / totalExchanges) * 100)
      : 100;

  // Star breakdown
  const starBreakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  return successResponse({
    userId: params.id,
    avgRating,
    totalReviews: reviews.length,
    totalCompleted,
    totalAccepted,
    completionRate,
    starBreakdown,
    isVerified: user.isVerified,
  });
}
