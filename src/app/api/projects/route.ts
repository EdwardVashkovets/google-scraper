import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

// GET: list projects.
//  - Customers see their own projects (with contact details).
//  - Developers see ALL projects, but contact details are REDACTED unless
//    they have an active subscription.
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  if (session.role === "CUSTOMER") {
    const projects = await prisma.project.findMany({
      where: { ownerId: session.uid },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ projects, gated: false });
  }

  // Developer (or admin): gate contact details behind subscription.
  const sub = await prisma.subscription.findUnique({ where: { userId: session.uid } });
  const hasAccess = sub?.status === "active" || session.role === "ADMIN";

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: { owner: { select: { name: true, company: true } } },
  });

  const shaped = projects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    budget: p.budget,
    createdAt: p.createdAt,
    customerName: hasAccess ? p.owner.name : "🔒 Locked",
    company: hasAccess ? p.owner.company : null,
    contactEmail: hasAccess ? p.contactEmail : null,
  }));

  return NextResponse.json({ projects: shaped, gated: !hasAccess });
}

const createSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(2000),
  budget: z.coerce.number().int().min(0).max(10_000_000),
  contactEmail: z.string().email(),
});

// POST: customers create a project / lead.
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (session.role !== "CUSTOMER") {
    return NextResponse.json(
      { error: "Only customers can post projects." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const project = await prisma.project.create({
    data: { ...parsed.data, ownerId: session.uid },
  });
  return NextResponse.json({ project });
}