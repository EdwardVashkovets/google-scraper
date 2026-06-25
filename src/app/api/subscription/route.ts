import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

// Mock subscription activation. In production, swap this for a Stripe Checkout
// session + webhook that flips status to "active". See DEPLOY.md.
export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (session.role !== "DEVELOPER") {
    return NextResponse.json(
      { error: "Only developers need a subscription to access customer leads." },
      { status: 403 }
    );
  }

  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  await prisma.subscription.upsert({
    where: { userId: session.uid },
    update: { plan: "pro", status: "active", startedAt: now, expiresAt: expires },
    create: {
      userId: session.uid,
      plan: "pro",
      status: "active",
      startedAt: now,
      expiresAt: expires,
    },
  });

  return NextResponse.json({ ok: true, plan: "pro", status: "active" });
}

export async function DELETE() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  await prisma.subscription.update({
    where: { userId: session.uid },
    data: { status: "canceled" },
  });
  return NextResponse.json({ ok: true });
}