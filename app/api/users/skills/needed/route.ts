import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateBody, successResponse, errorResponse } from "@/lib/api";
import { addNeededSkillSchema } from "@/lib/validations";

// ─── GET /api/users/skills/needed ────────────────────────────────────────────
export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const skills = await db.userSkillNeeded.findMany({
    where: { userId: user.id },
    include: { skill: true },
    orderBy: { createdAt: "asc" },
  });

  return successResponse(skills);
}

// ─── POST /api/users/skills/needed ───────────────────────────────────────────
export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const { data, error } = await validateBody(req, addNeededSkillSchema);
  if (error) return error;

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  // Enforce max 5
  const count = await db.userSkillNeeded.count({ where: { userId: user.id } });
  if (count >= 5) return errorResponse("Maximum 5 needed skills allowed", 400);

  // Check skill exists
  const skill = await db.skill.findUnique({ where: { id: data.skillId } });
  if (!skill) return errorResponse("Skill not found", 404);

  try {
    const userSkill = await db.userSkillNeeded.create({
      data: { userId: user.id, ...data },
      include: { skill: true },
    });
    return successResponse(userSkill, 201);
  } catch {
    return errorResponse(
      "You already have this skill in your needed list",
      409,
    );
  }
}
