import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateBody, successResponse, errorResponse } from "@/lib/api";
import { createReportSchema } from "@/lib/validations";

// ─── POST /api/reports ────────────────────────────────────────────────────────
export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { data, error } = await validateBody(req, createReportSchema);
  if (error) return error;

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  // Cannot report yourself
  if (data.reportedId === user.id) {
    return errorResponse("You cannot report yourself", 400);
  }

  // Reported user must exist
  const reported = await db.user.findUnique({
    where: { id: data.reportedId, isActive: true },
  });
  if (!reported) return errorResponse("User not found", 404);

  // Prevent duplicate reports between same users for same reason
  const existing = await db.report.findFirst({
    where: {
      reporterId: user.id,
      reportedId: data.reportedId,
      reason: data.reason,
      isResolved: false,
    },
  });
  if (existing)
    return errorResponse(
      "You already have a pending report for this user",
      409,
    );

  const report = await db.report.create({
    data: {
      reporterId: user.id,
      reportedId: data.reportedId,
      reason: data.reason,
      description: data.description,
    },
  });

  return successResponse(report, 201);
}
