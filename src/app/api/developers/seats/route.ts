import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { MAX_DEVELOPERS } from "@/lib/utils";

// Public: how many developer seats remain (for the landing page + signup).
export async function GET() {
  const taken = await prisma.user.count({
    where: { role: "DEVELOPER", approved: true },
  });
  return NextResponse.json({
    taken,
    max: MAX_DEVELOPERS,
    remaining: Math.max(0, MAX_DEVELOPERS - taken),
    full: taken >= MAX_DEVELOPERS,
  });
}