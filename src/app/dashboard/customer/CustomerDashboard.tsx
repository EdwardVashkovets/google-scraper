"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Briefcase, DollarSign, Mail } from "lucide-react";
import { cad } from "@/lib/utils";

type Project = {
  id: string;
  title: string;
  description: string;
  budget: number;
  contactEmail: string;
  createdAt: string;
};

export default function CustomerDashboard({ name }: { name: string }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", budget: "", contactEmail: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/projects");
    const data = await res.json();
    setProjects(data.projects || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, budget: Number(form.budget) }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed to create project");
      return;
    }
    setForm({ title: "", description: "", budget: "", contactEmail: "" });
    setShowForm(false);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl">Welcome, {name.split(" ")[0]} 👋</h1>
          <p className="text-white/50 mt-1">Manage your posted projects and connect with developers.</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="btn-glow inline-flex items-center gap-2 rounded-xl px-5 py-3 bg-gradient-to-r from-primary to-accent font-semibold"
        >
          <Plus className="h-4 w-4" /> New project
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={submit}
            className="glass rounded-3xl p-6 mb-8 space-y-4 overflow-hidden"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Project title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} placeholder="E-commerce rebuild" />
              <Input label="Budget (CAD)" type="number" value={form.budget} onChange={(v) => setForm({ ...form, budget: v })} placeholder="10000" />
            </div>
            <Input label="Contact email" type="email" value={form.contactEmail} onChange={(v) => setForm({ ...form, contactEmail: v })} placeholder="you@company.ca" />
            <label className="block">
              <span className="text-sm text-white/70">Description</span>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
                placeholder="Describe your project, scope, and timeline…"
                className="mt-1.5 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition resize-none"
              />
            </label>
            {error && <p className="text-sm text-red-400 bg-red-500/10 rounded-lg px-3 py-2">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="btn-glow rounded-xl px-5 py-2.5 bg-gradient-to-r from-primary to-accent font-semibold disabled:opacity-60"
            >
              {loading ? "Posting…" : "Post project"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {projects.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center">
          <Briefcase className="h-10 w-10 text-white/30 mx-auto mb-4" />
          <p className="text-white/60">No projects yet. Post your first one to get matched with a developer.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-3xl p-6"
            >
              <h3 className="font-display font-bold text-lg mb-2">{p.title}</h3>
              <p className="text-white/60 text-sm mb-4 line-clamp-3">{p.description}</p>
              <div className="flex items-center gap-4 text-sm text-white/50">
                <span className="inline-flex items-center gap-1.5">
                  <DollarSign className="h-4 w-4 text-accent" /> {cad(p.budget)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-accent" /> {p.contactEmail}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function Input({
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
        required
        className="mt-1.5 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition"
      />
    </label>
  );
}