"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Lock, Unlock, DollarSign, Mail, Building2, Sparkles, Check } from "lucide-react";
import { cad } from "@/lib/utils";

type Lead = {
  id: string;
  title: string;
  description: string;
  budget: number;
  customerName: string;
  company: string | null;
  contactEmail: string | null;
  createdAt: string;
};

export default function DeveloperDashboard({
  name,
  initialActive,
}: {
  name: string;
  initialActive: boolean;
}) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [gated, setGated] = useState(!initialActive);
  const [active, setActive] = useState(initialActive);
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/projects");
    const data = await res.json();
    setLeads(data.projects || []);
    setGated(data.gated);
  }
  useEffect(() => {
    load();
  }, []);

  async function subscribe() {
    setLoading(true);
    const res = await fetch("/api/subscription", { method: "POST" });
    setLoading(false);
    if (res.ok) {
      setActive(true);
      load();
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl">Hey, {name.split(" ")[0]} 💻</h1>
          <p className="text-white/50 mt-1">Browse customer projects and win new work.</p>
        </div>
        <div
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
            active ? "bg-green-500/15 text-green-300" : "bg-white/5 text-white/60"
          }`}
        >
          {active ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          {active ? "Pro — full access" : "Free — limited access"}
        </div>
      </div>

      {/* Subscription gate banner */}
      {!active && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-8 mb-8 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/10 -z-10" />
          <div className="flex items-start gap-4 flex-wrap">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-accent grid place-items-center shrink-0">
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-[240px]">
              <h2 className="font-display font-bold text-xl mb-1">Unlock customer contact details</h2>
              <p className="text-white/60 text-sm mb-4 max-w-lg">
                You can see project listings, but contact details are locked. Subscribe to DevConnect
                Pro for <span className="text-white font-semibold">$49/mo CAD</span> to reach customers directly.
              </p>
              <ul className="text-sm text-white/70 space-y-1.5 mb-5">
                {["Unlock all customer emails", "Priority project matching", "Cancel anytime"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-accent" /> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={subscribe}
                disabled={loading}
                className="btn-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 bg-gradient-to-r from-primary to-accent font-semibold disabled:opacity-60"
              >
                {loading ? "Activating…" : "Subscribe to Pro"}
              </button>
              <p className="text-xs text-white/30 mt-3">
                Demo mode: activates instantly. In production this opens Stripe Checkout.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Leads */}
      <h2 className="font-display font-bold text-xl mb-4">
        Open projects <span className="text-white/40 text-base">({leads.length})</span>
      </h2>
      <div className="grid sm:grid-cols-2 gap-5">
        {leads.map((lead, i) => (
          <motion.div
            key={lead.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-3xl p-6"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <h3 className="font-display font-bold text-lg">{lead.title}</h3>
              <span className="text-sm font-semibold text-accent whitespace-nowrap">{cad(lead.budget)}</span>
            </div>
            <p className="text-white/60 text-sm mb-4 line-clamp-3">{lead.description}</p>

            <div className="border-t border-white/10 pt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Building2 className="h-4 w-4 text-white/40" />
                {gated ? <span className="blur-sm select-none">Hidden Company</span> : lead.company || lead.customerName}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-white/40" />
                {gated || !lead.contactEmail ? (
                  <span className="inline-flex items-center gap-1.5 text-white/40">
                    <Lock className="h-3.5 w-3.5" /> Subscribe to unlock
                  </span>
                ) : (
                  <a href={`mailto:${lead.contactEmail}`} className="text-accent hover:underline">
                    {lead.contactEmail}
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {leads.length === 0 && (
        <div className="glass rounded-3xl p-12 text-center text-white/50">
          No open projects right now. Check back soon.
        </div>
      )}
    </div>
  );
}