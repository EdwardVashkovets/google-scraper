import { requireRole } from "@/lib/guard";
import CustomerDashboard from "./CustomerDashboard";

export default async function Page() {
  const session = await requireRole(["CUSTOMER"]);
  return <CustomerDashboard name={session.name} />;
}