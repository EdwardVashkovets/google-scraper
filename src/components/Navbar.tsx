"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type Me = { id: string; name: string; role: string } | null;

export default function Navbar() {
  const [me, setMe] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setMe(d.user))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  const dash =
    me?.role === "DEVELOPER" ? "/dashboard/developer" : me?.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/customer";

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 inset-x-0 z-50"
    >
      <div className="mx-auto max-w-7xl px-4 mt-4">
        <div className="glass rounded-2xl px-5 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display font-extrabold text-lg">
            <span className="inline-block h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-accent" />
            <span>Dev<span className="gradient-text">Connect</span></span>
          </Link>

          <div className="hidden md:flex items-center gap-7 text-sm text-white/70">
            <a href="/#how" className="hover:text-white transition">How it works</a>
            <a href="/#developers" className="hover:text-white transition">Developers</a>
            <a href="/#pricing" className="hover:text-white transition">Pricing</a>
          </div>

          <div className="flex items-center gap-3">
            {loaded && !me && (
              <>
                <Link href="/login" className="text-sm text-white/80 hover:text-white transition">
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="btn-glow text-sm font-semibold rounded-xl px-4 py-2 bg-gradient-to-r from-primary to-accent text-white"
                >
                  Get started
                </Link>
              </>
            )}
            {loaded && me && (
              <>
                <Link href={dash} className="text-sm text-white/80 hover:text-white transition">
                  Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="text-sm font-semibold rounded-xl px-4 py-2 border border-white/15 hover:bg-white/5 transition"
                >
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}