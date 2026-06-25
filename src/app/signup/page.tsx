"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, Briefcase, Code2, Lock } from "lucide-react";

function SignupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRole = params.get("role") === "developer" ? "DEVELOPER" : "CUSTOMER";

  const [role, setRole] = useState<"CUSTOMER" | "DEVELOPER">(initialRole);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
    title: "",
    skills: "",
    bio: "",
    hourly: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [seats, setSeats] = useState<{ remaining: number; max: number; full: boolean } | null>(null);

  useEffect(() => {
    fetch("/api/developers/seats").then((r) => r.json()).then(setSeats);
  }, []);

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        role,
        hourly: form.hourly ? Number(form.hourly) : undefined,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Signup failed");
      return;
    }
    router.push(role === "DEVELOPER" ? "/dashboard/developer" : "/dashboard/customer");
    router.refresh();
  }

  const devFull = role === "DEVELOPER" && seats?.full;

  return (
    <main className="min-h-screen grid place-items-center px-4 py-20">
      <div className="grid-bg absolute inset-0 -z-10" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg glass rounded-3xl p-8"
      >
        <Link href="/" className="flex items-center gap-2 font-display font-extrabold text-lg mb-6 justify-center">
          <span className="inline-block h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-accent" />
          Dev<span className="gradient-text">Connect</span>
        </Link>

        <h1 className="font-display font-bold text-2xl text-center mb-1">Create your account</h1>
        <p className="text-white/50 text-sm text-center mb-6">Choose how you want to join</p>

        {/* Role toggle */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <RoleCard
            active={role === "CUSTOMER"}
            onClick={() => setRole("CUSTOMER")}
            icon={Briefcase}
            title="Customer"
            desc="I need a developer"
          />
          <RoleCard
            active={role === "DEVELOPER"}
            onClick={() => setRole("DEVELOPER")}
            icon={Code2}
            title="Developer"
            desc={seats ? `${seats.remaining}/${seats.max} seats` : "Apply for a seat"}
          />
        </div>

        {devFull ? (
          <div className="text-center py-8">
            <Lock className="h-8 w-8 text-white/30 mx-auto mb-3" />
            <p className="text-white/70 font-medium mb-1">Developer roster is full</p>
            <p className="text-white/40 text-sm">
              All {seats?.max} seats are taken. Join as a customer or check back later.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Full name" value={form.name} onChange={(v) => set("name", v)} placeholder="Jane Doe" />
            <Field label="Email" type="email" value={form.email} onChange={(v) => set("email", v)} placeholder="you@example.com" />
            <Field label="Password" type="password" value={form.password} onChange={(v) => set("password", v)} placeholder="At least 6 characters" />

            <AnimatePresence mode="wait">
              {role === "CUSTOMER" ? (
                <motion.div key="cust" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                  <Field label="Company (optional)" value={form.company} onChange={(v) => set("company", v)} placeholder="Acme Inc." />
                </motion.div>
              ) : (
                <motion.div key="dev" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  <Field label="Professional title" value={form.title} onChange={(v) => set("title", v)} placeholder="Full-Stack Developer" />
                  <Field label="Skills (comma separated)" value={form.skills} onChange={(v) => set("skills", v)} placeholder="Next.js, TypeScript, Node" />
                  <Field label="Hourly rate (CAD)" type="number" value={form.hourly} onChange={(v) => set("hourly", v)} placeholder="95" />
                  <label className="block">
                    <span className="text-sm text-white/70">Short bio</span>
                    <textarea
                      value={form.bio}
                      onChange={(e) => set("bio", e.target.value)}
                      rows={3}
                      placeholder="Tell customers what you're great at…"
                      className="mt-1.5 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition resize-none"
                    />
                  </label>
                </motion.div>
              )}
            </AnimatePresence>

            {error && <p className="text-sm text-red-400 bg-red-500/10 rounded-lg px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="btn-glow w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 bg-gradient-to-r from-primary to-accent font-semibold disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {loading ? "Creating…" : `Sign up as ${role === "DEVELOPER" ? "developer" : "customer"}`}
            </button>
          </form>
        )}

        <p className="text-sm text-white/50 text-center mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </main>
  );
}

function RoleCard({
  active,
  onClick,
  icon: Icon,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  title: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl p-4 text-left border transition-all ${
        active ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-white/10 hover:border-white/25"
      }`}
    >
      <Icon className={`h-5 w-5 mb-2 ${active ? "text-accent" : "text-white/50"}`} />
      <div className="font-semibold text-sm">{title}</div>
      <div className="text-xs text-white/40">{desc}</div>
    </button>
  );
}

function Field({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm text-white/70">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition"
      />
    </label>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupInner />
    </Suspense>
  );
}