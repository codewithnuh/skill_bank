import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

// ─── DELETE /api/users/skills/offered/[skillId] ───────────────────────────────
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ skillId: string }> },
) {
  const { userId: clerkId } = await auth();
  console.log("DELETE REQUEST ENVOKED");
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);
  const skillId = (await params).skillId;

  const existing = await db.userSkillOffered.findUnique({
    where: { userId_skillId: { userId: user.id, skillId } },
  });
  if (!existing) return errorResponse("Skill not found on your profile", 404);

  await db.userSkillOffered.delete({
    where: { userId_skillId: { userId: user.id, skillId } },
  });

  return successResponse({ deleted: true });
}
