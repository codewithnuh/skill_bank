import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import {
  validateBody,
  validateQuery,
  successResponse,
  errorResponse,
} from "@/lib/api";
import { createReviewSchema, reviewQuerySchema } from "@/lib/validations";
import { notifyReviewReceived } from "@/lib/notifications";

// ─── GET /api/reviews ─────────────────────────────────────────────────────────
// Get reviews for a user — ?userId= to specify which user
export async function GET(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { data: query, error } = validateQuery(searchParams, reviewQuerySchema);
  if (error) return error;

  // If no userId given, return reviews for current user
  let targetUserId = query.userId;
  if (!targetUserId) {
    const user = await db.user.findUnique({ where: { clerkId } });
    if (!user) return errorResponse("User not found", 404);
    targetUserId = user.id;
  }

  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    db.review.findMany({
      where: { revieweeId: targetUserId, isPublic: true },
      include: {
        reviewer: { select: { id: true, name: true, photoUrl: true } },
        exchange: { select: { offeredSkill: true, neededSkill: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    db.review.count({ where: { revieweeId: targetUserId, isPublic: true } }),
  ]);

  // Compute average
  const allRatings = await db.review.findMany({
    where: { revieweeId: targetUserId },
    select: { rating: true },
  });
  const avgRating =
    allRatings.length > 0
      ? allRatings.reduce((a, b) => a + b.rating, 0) / allRatings.length
      : null;

  return successResponse({
    reviews,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    avgRating,
  });
}

// ─── POST /api/reviews ────────────────────────────────────────────────────────
export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { data, error } = await validateBody(req, createReviewSchema);
  if (error) return error;

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const exchange = await db.exchange.findUnique({
    where: { id: data.exchangeId },
  });
  if (!exchange) return errorResponse("Exchange not found", 404);

  // Exchange must be completed
  if (exchange.status !== "COMPLETED") {
    return errorResponse("Can only review a completed exchange", 400);
  }

  // Reviewer must be participant
  const isRequester = exchange.requesterId === user.id;
  const isProvider = exchange.providerId === user.id;
  if (!isRequester && !isProvider) {
    return errorResponse("You are not part of this exchange", 403);
  }

  // Determine who is being reviewed
  const revieweeId = isRequester ? exchange.providerId : exchange.requesterId;

  // Prevent duplicate
  const existing = await db.review.findUnique({
    where: {
      exchangeId_reviewerId: {
        exchangeId: data.exchangeId,
        reviewerId: user.id,
      },
    },
  });
  if (existing) return errorResponse("You already reviewed this exchange", 409);

  const review = await db.review.create({
    data: {
      exchangeId: data.exchangeId,
      reviewerId: user.id,
      revieweeId,
      rating: data.rating,
      comment: data.comment,
      isPublic: data.isPublic,
    },
    include: {
      reviewer: { select: { id: true, name: true, photoUrl: true } },
    },
  });

  // Notify reviewee
  await notifyReviewReceived(revieweeId, { name: user.name }, data.rating);

  return successResponse(review, 201);
}
