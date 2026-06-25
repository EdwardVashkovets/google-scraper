import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export async function requireRole(roles: string[]) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!roles.includes(session.role)) {
    // Send them to their correct dashboard.
    const dest =
      session.role === "DEVELOPER"
        ? "/dashboard/developer"
        : session.role === "ADMIN"
        ? "/dashboard/admin"
        : "/dashboard/customer";
    redirect(dest);
  }
  return session;
}