import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  // Admin
  await prisma.user.upsert({
    where: { email: "admin@devconnect.ca" },
    update: {},
    create: {
      email: "admin@devconnect.ca",
      name: "Platform Admin",
      password,
      role: "ADMIN",
      approved: true,
      subscription: { create: { plan: "pro", status: "active" } },
    },
  });

  // A sample customer with a project
  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      email: "customer@example.com",
      name: "Jane Customer",
      password,
      role: "CUSTOMER",
      company: "Maple Retail Co.",
      subscription: { create: {} },
    },
  });

  const count = await prisma.project.count({ where: { ownerId: customer.id } });
  if (count === 0) {
    await prisma.project.createMany({
      data: [
        {
          ownerId: customer.id,
          title: "E-commerce site rebuild",
          description:
            "We need a modern Next.js storefront with Stripe checkout and a headless CMS. ~30 products.",
          budget: 12000,
          contactEmail: "jane@mapleretail.ca",
        },
        {
          ownerId: customer.id,
          title: "Booking system for clinic",
          description:
            "Appointment booking web app with calendar, reminders, and admin dashboard.",
          budget: 8000,
          contactEmail: "jane@mapleretail.ca",
        },
      ],
    });
  }

  // Two sample developers (seats 1 and 2 of 5)
  await prisma.user.upsert({
    where: { email: "dev1@example.com" },
    update: {},
    create: {
      email: "dev1@example.com",
      name: "Alex Rivera",
      password,
      role: "DEVELOPER",
      approved: true,
      title: "Full-Stack Developer",
      skills: "Next.js, TypeScript, Node, PostgreSQL",
      bio: "8 years building SaaS products. I ship fast and clean.",
      hourly: 95,
      subscription: { create: { plan: "none", status: "inactive" } },
    },
  });

  await prisma.user.upsert({
    where: { email: "dev2@example.com" },
    update: {},
    create: {
      email: "dev2@example.com",
      name: "Priya Sharma",
      password,
      role: "DEVELOPER",
      approved: true,
      title: "Frontend Engineer & Designer",
      skills: "React, Framer Motion, Tailwind, Figma",
      bio: "I craft delightful, animated interfaces that convert.",
      hourly: 85,
      subscription: { create: { plan: "pro", status: "active" } },
    },
  });

  console.log("Seed complete. Login with any account / password: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());