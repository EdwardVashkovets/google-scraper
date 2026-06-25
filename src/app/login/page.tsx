"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Login failed");
      return;
    }
    const role = data.user.role;
    router.push(
      role === "DEVELOPER" ? "/dashboard/developer" : role === "ADMIN" ? "/dashboard/admin" : "/dashboard/customer"
    );
    router.refresh();
  }

  return (
    <main className="min-h-screen grid place-items-center px-4">
      <div className="grid-bg absolute inset-0 -z-10" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass rounded-3xl p-8"
      >
        <Link href="/" className="flex items-center gap-2 font-display font-extrabold text-lg mb-8 justify-center">
          <span className="inline-block h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-accent" />
          Dev<span className="gradient-text">Connect</span>
        </Link>

        <h1 className="font-display font-bold text-2xl text-center mb-1">Welcome back</h1>
        <p className="text-white/50 text-sm text-center mb-8">Log in to your account</p>

        <form onSubmit={submit} className="space-y-4">
          <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" />

          {error && <p className="text-sm text-red-400 bg-red-500/10 rounded-lg px-3 py-2">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-glow w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 bg-gradient-to-r from-primary to-accent font-semibold disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="text-sm text-white/50 text-center mt-6">
          No account?{" "}
          <Link href="/signup" className="text-accent hover:underline">
            Sign up
          </Link>
        </p>

        <div className="mt-6 text-xs text-white/30 text-center border-t border-white/10 pt-4">
          Demo: customer@example.com / dev1@example.com · password123
        </div>
      </motion.div>
    </main>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  type: string;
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
        required
        className="mt-1.5 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition"
      />
    </label>
  );
}