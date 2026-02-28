import { NextResponse } from "next/server";
import { ZodSchema, ZodError } from "zod";

// ─── Standard success response ────────────────────────────────────────────────
export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

// ─── Standard error response ──────────────────────────────────────────────────
export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

// ─── Zod validation error response ───────────────────────────────────────────
export function validationError(error: ZodError) {
  return NextResponse.json(
    {
      success: false,
      error: "Validation failed",
      fields: error.flatten().fieldErrors,
    },
    { status: 400 },
  );
}

// ─── Parse + validate request body ───────────────────────────────────────────
export async function validateBody<T>(
  req: Request,
  schema: ZodSchema<T>,
): Promise<{ data: T; error: null } | { data: null; error: NextResponse }> {
  try {
    const body = await req.json();
    const data = schema.parse(body);
    return { data, error: null };
  } catch (err) {
    if (err instanceof ZodError) {
      return { data: null, error: validationError(err) };
    }
    return { data: null, error: errorResponse("Invalid JSON body", 400) };
  }
}

// ─── Parse + validate query params ───────────────────────────────────────────
export function validateQuery<T>(
  searchParams: URLSearchParams,
  schema: ZodSchema<T>,
): { data: T; error: null } | { data: null; error: NextResponse } {
  try {
    const obj = Object.fromEntries(searchParams.entries());
    const data = schema.parse(obj);
    return { data, error: null };
  } catch (err) {
    if (err instanceof ZodError) {
      return { data: null, error: validationError(err) };
    }
    return {
      data: null,
      error: errorResponse("Invalid query parameters", 400),
    };
  }
}
