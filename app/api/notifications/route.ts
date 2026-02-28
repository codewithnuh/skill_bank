import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateQuery, successResponse, errorResponse } from "@/lib/api";
import { notificationQuerySchema } from "@/lib/validations";

// ─── GET /api/notifications ───────────────────────────────────────────────────
export async function GET(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { data: query, error } = validateQuery(
    searchParams,
    notificationQuerySchema,
  );
  if (error) return error;

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const page = query.page ?? 1;
  const limit = query.limit ?? 20;
  const skip = (page - 1) * limit;

  const where = {
    userId: user.id,
    ...(query.unreadOnly && { isRead: false }),
  };

  const [notifications, total, unreadCount] = await Promise.all([
    db.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    db.notification.count({ where }),
    db.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  return successResponse({
    notifications,
    total,
    unreadCount,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
