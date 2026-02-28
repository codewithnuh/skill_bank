import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import {
  validateBody,
  validateQuery,
  successResponse,
  errorResponse,
} from "@/lib/api";
import { createExchangeSchema, exchangeQuerySchema } from "@/lib/validations";
import { notifyRequestReceived } from "@/lib/notifications";

// ─── GET /api/exchanges ───────────────────────────────────────────────────────
// Returns all exchanges for the current user (sent + received)
export async function GET(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { data: query, error } = validateQuery(
    searchParams,
    exchangeQuerySchema,
  );
  if (error) return error;

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const skip = (page - 1) * limit;

  const where = {
    OR: [{ requesterId: user.id }, { providerId: user.id }],
    ...(query.status && { status: query.status }),
  };

  const [exchanges, total] = await Promise.all([
    db.exchange.findMany({
      where,
      include: {
        requester: {
          select: { id: true, name: true, photoUrl: true, isVerified: true },
        },
        provider: {
          select: { id: true, name: true, photoUrl: true, isVerified: true },
        },
        offeredSkill: true,
        neededSkill: true,
        reviews: true,
        messages: { orderBy: { createdAt: "desc" }, take: 1 }, // last message preview
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    db.exchange.count({ where }),
  ]);

  return successResponse({
    exchanges,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}

// ─── POST /api/exchanges ──────────────────────────────────────────────────────
// Creates a new exchange request
export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { data, error } = await validateBody(req, createExchangeSchema);
  if (error) return error;

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  // Cannot exchange with yourself
  if (data.providerId === user.id) {
    return errorResponse("You cannot send a request to yourself", 400);
  }

  // Provider must exist
  const provider = await db.user.findUnique({
    where: { id: data.providerId, isActive: true },
  });
  if (!provider) return errorResponse("Provider not found", 404);

  // Check offeredSkill belongs to requester
  const offeredSkill = await db.userSkillOffered.findUnique({
    where: {
      userId_skillId: { userId: user.id, skillId: data.offeredSkillId },
    },
    include: { skill: true },
  });
  if (!offeredSkill) {
    return errorResponse("Offered skill is not in your skills list", 400);
  }

  // Check neededSkill belongs to provider
  const neededSkill = await db.userSkillOffered.findUnique({
    where: {
      userId_skillId: { userId: data.providerId, skillId: data.neededSkillId },
    },
    include: { skill: true },
  });
  if (!neededSkill) {
    return errorResponse("Provider does not offer the requested skill", 400);
  }

  // No duplicate pending exchange between same two users
  const existing = await db.exchange.findFirst({
    where: {
      requesterId: user.id,
      providerId: data.providerId,
      status: "PENDING",
    },
  });
  if (existing) {
    return errorResponse(
      "You already have a pending request with this user",
      409,
    );
  }

  const exchange = await db.exchange.create({
    data: {
      requesterId: user.id,
      providerId: data.providerId,
      offeredSkillId: data.offeredSkillId,
      neededSkillId: data.neededSkillId,
      message: data.message,
      format: data.format,
      proposedDays: data.proposedDays ?? [],
    },
    include: {
      requester: true,
      provider: true,
      offeredSkill: true,
      neededSkill: true,
    },
  });

  // Notify provider
  await notifyRequestReceived(
    data.providerId,
    { name: user.name },
    exchange.id,
    offeredSkill.skill.name,
  );

  return successResponse(exchange, 201);
}
