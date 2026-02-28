import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

// ─── PATCH /api/notifications/[id]/read ──────────────────────────────────────
export async function PATCH(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const notification = await db.notification.findUnique({
    where: { id: params.id },
  });
  if (!notification) return errorResponse("Notification not found", 404);
  if (notification.userId !== user.id) return errorResponse("Forbidden", 403);

  const updated = await db.notification.update({
    where: { id: params.id },
    data: { isRead: true },
  });

  return successResponse(updated);
}
