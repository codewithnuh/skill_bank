import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const user = await currentUser();
  console.log(user);
  const { getToken, userId } = await auth();
  const token = await getToken({ template: "testing-template" });

  return NextResponse.json({ token, userId });
}
