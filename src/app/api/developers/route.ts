import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Public developer directory for the landing page.
export async function GET() {
  const devs = await prisma.user.findMany({
    where: { role: "DEVELOPER", approved: true },
    select: { id: true, name: true, title: true, skills: true, bio: true, hourly: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ developers: devs });
}