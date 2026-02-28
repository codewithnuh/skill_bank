import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateBody, successResponse, errorResponse } from "@/lib/api";
import { updateExchangeSchema } from "@/lib/validations";
import {
  notifyRequestAccepted,
  notifyRequestDeclined,
  notifyExchangeCompleted,
} from "@/lib/notifications";
import { checkAndAwardBadges } from "@/lib/badges";

// ─── GET /api/exchanges/[id] ──────────────────────────────────────────────────
export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const exchange = await db.exchange.findUnique({
    where: { id: params.id },
    include: {
      requester: {
        select: { id: true, name: true, photoUrl: true, isVerified: true },
      },
      provider: {
        select: { id: true, name: true, photoUrl: true, isVerified: true },
      },
      offeredSkill: true,
      neededSkill: true,
      reviews: {
        include: {
          reviewer: { select: { id: true, name: true, photoUrl: true } },
        },
      },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!exchange) return errorResponse("Exchange not found", 404);

  // Only requester or provider can view
  const isParticipant =
    exchange.requesterId === user.id || exchange.providerId === user.id;
  if (!isParticipant) return errorResponse("Forbidden", 403);

  return successResponse(exchange);
}

// ─── PATCH /api/exchanges/[id] ────────────────────────────────────────────────
// Actions: accept | decline | complete | cancel
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } },
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { data, error } = await validateBody(req, updateExchangeSchema);
  if (error) return error;

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const exchange = await db.exchange.findUnique({
    where: { id: params.id },
    include: {
      requester: true,
      provider: true,
      offeredSkill: true,
      neededSkill: true,
    },
  });
  if (!exchange) return errorResponse("Exchange not found", 404);

  const isRequester = exchange.requesterId === user.id;
  const isProvider = exchange.providerId === user.id;

  if (!isRequester && !isProvider) return errorResponse("Forbidden", 403);

  const { action } = data;

  // ── ACCEPT ─────────────────────────────────────────────────────────────────
  if (action === "accept") {
    if (!isProvider) return errorResponse("Only the provider can accept", 403);
    if (exchange.status !== "PENDING")
      return errorResponse("Can only accept a PENDING exchange", 400);

    const updated = await db.exchange.update({
      where: { id: params.id },
      data: { status: "ACCEPTED", acceptedAt: new Date() },
    });

    await notifyRequestAccepted(
      exchange.requesterId,
      exchange.provider,
      exchange.id,
    );

    return successResponse(updated);
  }

  // ── DECLINE ────────────────────────────────────────────────────────────────
  if (action === "decline") {
    if (!isProvider) return errorResponse("Only the provider can decline", 403);
    if (exchange.status !== "PENDING")
      return errorResponse("Can only decline a PENDING exchange", 400);

    const updated = await db.exchange.update({
      where: { id: params.id },
      data: { status: "DECLINED" },
    });

    await notifyRequestDeclined(
      exchange.requesterId,
      exchange.provider,
      exchange.id,
    );

    return successResponse(updated);
  }

  // ── CANCEL ─────────────────────────────────────────────────────────────────
  if (action === "cancel") {
    if (!isRequester)
      return errorResponse("Only the requester can cancel", 403);
    if (exchange.status !== "PENDING")
      return errorResponse("Can only cancel a PENDING exchange", 400);

    const updated = await db.exchange.update({
      where: { id: params.id },
      data: { status: "CANCELLED" },
    });

    return successResponse(updated);
  }

  // ── COMPLETE ───────────────────────────────────────────────────────────────
  if (action === "complete") {
    if (exchange.status !== "ACCEPTED") {
      return errorResponse("Can only complete an ACCEPTED exchange", 400);
    }

    // Update the side of whoever is marking complete
    const updateData = isRequester
      ? { requesterDone: true }
      : { providerDone: true };

    // Check if other side already done
    const bothDone = isRequester
      ? exchange.providerDone // provider already done
      : exchange.requesterDone; // requester already done

    const finalUpdate = bothDone
      ? { ...updateData, status: "COMPLETED" as const, completedAt: new Date() }
      : updateData;

    const updated = await db.exchange.update({
      where: { id: params.id },
      data: finalUpdate,
    });

    // If fully completed — notify both and award badges
    if (bothDone) {
      const otherUserId = isRequester
        ? exchange.providerId
        : exchange.requesterId;
      const otherUser = isRequester ? exchange.provider : exchange.requester;

      await notifyExchangeCompleted(user.id, otherUser, exchange.id);
      await notifyExchangeCompleted(
        otherUserId,
        { name: user.name },
        exchange.id,
      );

      await checkAndAwardBadges(user.id);
      await checkAndAwardBadges(otherUserId);
    }

    return successResponse(updated);
  }

  return errorResponse("Invalid action", 400);
}
