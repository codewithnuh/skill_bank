import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateBody, successResponse, errorResponse } from "@/lib/api";
import { addOfferedSkillSchema } from "@/lib/validations";

// ─── GET /api/users/skills/offered ───────────────────────────────────────────
export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) return errorResponse("User not found", 404);

  const skills = await db.userSkillOffered.findMany({
    where: { userId: user.id },
    include: { skill: true },
    orderBy: { createdAt: "asc" },
  });

  return successResponse(skills);
}

// ─── POST /api/users/skills/offered ──────────────────────────────────────────
export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return errorResponse("Unauthorized", 401);
  console.log("Pass 1 ");
  const { data, error } = await validateBody(req, addOfferedSkillSchema);
  console.log("Pass 2 ");
  console.log(error);
  const user = await db.user.findUnique({ where: { clerkId } });
  console.log("Pass 3 ");
  if (!user) return errorResponse("User not found", 404);

  // Enforce max 5
  const count = await db.userSkillOffered.count({ where: { userId: user.id } });
  console.log("Pass 4 ");
  if (count >= 5) return errorResponse("Maximum 5 offered skills allowed", 400);

  // Check skill exists
  const skill = await db.skill.findUnique({ where: { id: data!.skillId } });
  if (!skill) return errorResponse("Skill not found", 404);

  try {
    if (!user.id && !data) throw new Error("Please Provide full data");
    if (data) {
      console.log("Pass 6  ");
      const userSkill = await db.userSkillOffered.createMany({
        data: [
          {
            userId: user.id,
            skillId: data.skillId,
            availability: data.availability,
          },
        ],
        skipDuplicates: true,
      });

      return successResponse(userSkill, 201);
    }
  } catch (error) {
    console.log({ error });
    return errorResponse("You already offer this skill", 409);
  }
}
