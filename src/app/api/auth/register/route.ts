import { NextResponse } from "next/server";
import { z } from "zod";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { MAX_DEVELOPERS } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(200),
  role: z.enum(["CUSTOMER", "DEVELOPER"]),
  // developer-only optional fields
  title: z.string().max(120).optional(),
  skills: z.string().max(300).optional(),
  bio: z.string().max(1000).optional(),
  hourly: z.coerce.number().int().min(0).max(10000).optional(),
  company: z.string().max(120).optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  // Enforce: max 5 approved developers.
  if (data.role === "DEVELOPER") {
    const devCount = await prisma.user.count({
      where: { role: "DEVELOPER", approved: true },
    });
    if (devCount >= MAX_DEVELOPERS) {
      return NextResponse.json(
        {
          error: `Developer roster is full. Only ${MAX_DEVELOPERS} developers can be on the platform. Please apply again later.`,
        },
        { status: 403 }
      );
    }
  }

  const hash = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hash,
      role: data.role,
      company: data.company,
      title: data.title,
      skills: data.skills,
      bio: data.bio,
      hourly: data.hourly,
      // First 5 developers are auto-approved (take a seat on the roster).
      approved: data.role === "DEVELOPER",
      subscription: { create: { plan: "none", status: "inactive" } },
    },
  });

  await createSession({
    uid: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}