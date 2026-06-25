import Navbar from "@/components/Navbar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="grid-bg absolute inset-0 -z-10 h-screen" />
      <div className="mx-auto max-w-6xl px-4 pt-32 pb-20">{children}</div>
    </div>
  );
}