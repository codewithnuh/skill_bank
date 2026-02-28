import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateBody, successResponse, errorResponse } from "@/lib/api";
import { sendMessageSchema } from "@/lib/validations";

// ─── GET /api/exchanges/[id]/messages ────────────────────────────────────────
export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const exchange = await db.exchange.findUnique({ where: { id: params.id } });
  if (!exchange) return errorResponse("Exchange not found", 404);

  const isParticipant =
    exchange.requesterId === user.id || exchange.providerId === user.id;
  if (!isParticipant) return errorResponse("Forbidden", 403);

  // Mark all messages as read for this user
  await db.exchangeMessage.updateMany({
    where: { exchangeId: params.id, senderId: { not: user.id }, isRead: false },
    data: { isRead: true },
  });

  const messages = await db.exchangeMessage.findMany({
    where: { exchangeId: params.id },
    orderBy: { createdAt: "asc" },
  });

  return successResponse(messages);
}

// ─── POST /api/exchanges/[id]/messages ───────────────────────────────────────
export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { data, error } = await validateBody(req, sendMessageSchema);
  if (error) return error;

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const exchange = await db.exchange.findUnique({ where: { id: params.id } });
  if (!exchange) return errorResponse("Exchange not found", 404);

  const isParticipant =
    exchange.requesterId === user.id || exchange.providerId === user.id;
  if (!isParticipant) return errorResponse("Forbidden", 403);

  // Can only message on ACCEPTED exchanges
  if (exchange.status !== "ACCEPTED") {
    return errorResponse("Can only send messages on accepted exchanges", 400);
  }

  const message = await db.exchangeMessage.create({
    data: {
      exchangeId: params.id,
      senderId: user.id,
      content: data.content,
    },
  });

  return successResponse(message, 201);
}
