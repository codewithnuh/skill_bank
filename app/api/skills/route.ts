import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { validateQuery, successResponse, errorResponse } from "@/lib/api";
import { skillsQuerySchema } from "@/lib/validations";

// ─── GET /api/skills ──────────────────────────────────────────────────────────
// Returns all skills — supports ?category= and ?search= filters
export async function GET(req: Request) {
  // const { userId: clerkId } = await auth();
  // if (!clerkId) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { data: query, error } = validateQuery(searchParams, skillsQuerySchema);
  if (error) return error;

  const skills = await db.skill.findMany({
    where: {
      isActive: true,
      ...(query.category && { category: query.category }),
      ...(query.search && {
        name: { contains: query.search, mode: "insensitive" },
      }),
    },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return successResponse(skills);
}
