import { requireRole } from "@/lib/guard";
import { prisma } from "@/lib/db";
import DeveloperDashboard from "./DeveloperDashboard";

export default async function Page() {
  const session = await requireRole(["DEVELOPER"]);
  const sub = await prisma.subscription.findUnique({ where: { userId: session.uid } });
  return (
    <DeveloperDashboard
      name={session.name}
      initialActive={sub?.status === "active"}
    />
  );
}