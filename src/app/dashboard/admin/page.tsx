import { requireRole } from "@/lib/guard";
import { prisma } from "@/lib/db";
import { MAX_DEVELOPERS, cad } from "@/lib/utils";

export default async function Page() {
  await requireRole(["ADMIN"]);

  const [customers, developers, projects, activeSubs] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.user.count({ where: { role: "DEVELOPER", approved: true } }),
    prisma.project.count(),
    prisma.subscription.count({ where: { status: "active" } }),
  ]);

  const recentProjects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { owner: { select: { name: true } } },
  });

  const stats = [
    { label: "Customers", value: customers },
    { label: "Developers", value: `${developers} / ${MAX_DEVELOPERS}` },
    { label: "Projects", value: projects },
    { label: "Active subscriptions", value: activeSubs },
  ];

  return (
    <div>
      <h1 className="font-display font-extrabold text-3xl mb-1">Admin overview</h1>
      <p className="text-white/50 mb-8">Platform health at a glance.</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-6">
            <div className="text-3xl font-display font-extrabold">{s.value}</div>
            <div className="text-sm text-white/50 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 className="font-display font-bold text-xl mb-4">Recent projects</h2>
      <div className="glass rounded-3xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-white/50 text-left">
            <tr>
              <th className="px-5 py-3 font-medium">Title</th>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Budget</th>
            </tr>
          </thead>
          <tbody>
            {recentProjects.map((p) => (
              <tr key={p.id} className="border-t border-white/5">
                <td className="px-5 py-3">{p.title}</td>
                <td className="px-5 py-3 text-white/60">{p.owner.name}</td>
                <td className="px-5 py-3 text-accent">{cad(p.budget)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}