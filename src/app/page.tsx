"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  ShieldCheck,
  Zap,
  Users,
  Star,
  Briefcase,
  Lock,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";

type Dev = {
  id: string;
  name: string;
  title: string | null;
  skills: string | null;
  bio: string | null;
  hourly: number | null;
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const [devs, setDevs] = useState<Dev[]>([]);
  const [seats, setSeats] = useState<{ taken: number; max: number; remaining: number } | null>(null);

  useEffect(() => {
    fetch("/api/developers").then((r) => r.json()).then((d) => setDevs(d.developers || []));
    fetch("/api/developers/seats").then((r) => r.json()).then(setSeats);
  }, []);

  return (
    <main className="relative min-h-screen">
      <Navbar />

      {/* HERO */}
      <section ref={heroRef} className="relative pt-40 pb-32 px-4 overflow-hidden">
        <div className="grid-bg absolute inset-0 -z-10" />
        <motion.div style={{ y, opacity }} className="mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-white/80 mb-6"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            {seats ? (
              <span>
                {seats.remaining > 0
                  ? `${seats.remaining} of ${seats.max} developer seats open`
                  : "Developer roster is full"}
              </span>
            ) : (
              <span>Canada&apos;s curated developer network</span>
            )}
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="font-display font-extrabold tracking-tight text-5xl sm:text-7xl leading-[1.05]"
          >
            Hire <span className="gradient-text">elite web developers</span>
            <br /> without the noise
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={1}
            initial="hidden"
            animate="show"
            className="mt-6 text-lg text-white/65 max-w-2xl mx-auto"
          >
            DevConnect pairs Canadian businesses with a hand-picked roster of just five
            world-class developers. Post your project, get matched, and build something great.
          </motion.p>

          <motion.div
            variants={fadeUp}
            custom={2}
            initial="hidden"
            animate="show"
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/signup?role=customer"
              className="btn-glow group inline-flex items-center gap-2 rounded-xl px-7 py-3.5 bg-gradient-to-r from-primary to-accent font-semibold text-white"
            >
              Post a project
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/signup?role=developer"
              className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 glass font-semibold text-white hover:bg-white/10 transition"
            >
              Apply as a developer
            </Link>
          </motion.div>

          {/* Floating stat cards */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              { icon: Users, label: "Vetted developers", value: `${seats?.max ?? 5} max` },
              { icon: Zap, label: "Avg. match time", value: "48 hrs" },
              { icon: ShieldCheck, label: "Secure & private", value: "100%" },
              { icon: Star, label: "Client rating", value: "4.9/5" },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                variants={fadeUp}
                custom={i + 3}
                initial="hidden"
                animate="show"
                className="glass rounded-2xl p-5 text-left"
              >
                <s.icon className="h-5 w-5 text-accent mb-3" />
                <div className="text-2xl font-bold font-display">{s.value}</div>
                <div className="text-xs text-white/50 mt-1">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-28 px-4">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="How it works"
            title="From idea to launch in three steps"
          />
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Briefcase,
                title: "Post your project",
                body: "Sign up as a customer and describe what you need. Budget, scope, timeline — all in one place.",
              },
              {
                icon: Code2,
                title: "Get matched",
                body: "Our roster of five elite developers reviews active projects and reaches out to the right fit.",
              },
              {
                icon: Zap,
                title: "Build & ship",
                body: "Collaborate directly, track progress, and launch. No middlemen, no bloated agency fees.",
              },
            ].map((step, i) => (
              <motion.div
                key={step.title}
                variants={fadeUp}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-80px" }}
                className="glass rounded-3xl p-8 relative group hover:border-primary/40 transition-colors"
              >
                <div className="absolute top-6 right-8 text-6xl font-display font-extrabold text-white/5 group-hover:text-primary/10 transition-colors">
                  0{i + 1}
                </div>
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-accent grid place-items-center mb-5">
                  <step.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-display font-bold text-xl mb-2">{step.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{step.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* DEVELOPERS */}
      <section id="developers" className="py-28 px-4">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="The roster"
            title="Meet the developers"
            subtitle="A deliberately small, hand-picked team. Quality over quantity — only five seats, ever."
          />
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {devs.map((d, i) => (
              <motion.div
                key={d.id}
                variants={fadeUp}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                className="glass rounded-3xl p-6 hover:-translate-y-1 transition-transform"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-accent grid place-items-center font-display font-bold text-xl">
                    {d.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold">{d.name}</div>
                    <div className="text-xs text-accent">{d.title}</div>
                  </div>
                </div>
                <p className="text-sm text-white/60 mb-4 line-clamp-3">{d.bio}</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(d.skills || "").split(",").slice(0, 4).map((s) => (
                    <span key={s} className="text-[11px] rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-white/70">
                      {s.trim()}
                    </span>
                  ))}
                </div>
                {d.hourly && (
                  <div className="text-sm text-white/50">
                    From <span className="text-white font-semibold">${d.hourly}</span>/hr CAD
                  </div>
                )}
              </motion.div>
            ))}
            {Array.from({ length: Math.max(0, (seats?.remaining ?? 0)) }).map((_, i) => (
              <motion.div
                key={`open-${i}`}
                variants={fadeUp}
                custom={devs.length + i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="rounded-3xl p-6 border border-dashed border-white/15 grid place-items-center text-center min-h-[220px]"
              >
                <div>
                  <Lock className="h-6 w-6 text-white/30 mx-auto mb-3" />
                  <div className="text-sm text-white/50 mb-3">Open seat</div>
                  <Link href="/signup?role=developer" className="text-sm text-accent hover:underline">
                    Apply now →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-28 px-4">
        <div className="mx-auto max-w-5xl">
          <SectionHeading eyebrow="Pricing" title="Simple, transparent plans" />
          <div className="mt-16 grid md:grid-cols-2 gap-6">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="glass rounded-3xl p-8"
            >
              <div className="text-sm text-accent font-semibold mb-2">For Customers</div>
              <div className="text-4xl font-display font-extrabold mb-1">Free</div>
              <p className="text-white/50 text-sm mb-6">Post projects at no cost.</p>
              <ul className="space-y-3 text-sm text-white/70 mb-8">
                {["Post unlimited projects", "Get matched with vetted devs", "Direct messaging", "No commission fees"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-accent" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup?role=customer" className="block text-center btn-glow rounded-xl py-3 bg-gradient-to-r from-primary to-accent font-semibold">
                Start free
              </Link>
            </motion.div>

            <motion.div
              variants={fadeUp}
              custom={1}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="glass rounded-3xl p-8 relative border-primary/40 ring-1 ring-primary/30"
            >
              <div className="absolute -top-3 right-8 text-[11px] font-bold uppercase tracking-wide bg-gradient-to-r from-primary to-accent rounded-full px-3 py-1">
                Developers
              </div>
              <div className="text-sm text-accent font-semibold mb-2">For Developers</div>
              <div className="text-4xl font-display font-extrabold mb-1">
                $49<span className="text-lg text-white/40 font-normal">/mo CAD</span>
              </div>
              <p className="text-white/50 text-sm mb-6">Unlock full access to customer leads.</p>
              <ul className="space-y-3 text-sm text-white/70 mb-8">
                {["View all customer projects", "Unlock contact details", "Priority matching", "Cancel anytime"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-accent" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup?role=developer" className="block text-center btn-glow rounded-xl py-3 bg-gradient-to-r from-primary to-accent font-semibold">
                Apply for a seat
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-4xl glass rounded-[2rem] p-12 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/10 -z-10" />
          <h2 className="font-display font-extrabold text-4xl mb-4">
            Ready to build something great?
          </h2>
          <p className="text-white/65 mb-8 max-w-xl mx-auto">
            Join DevConnect today. Whether you need a developer or you are one, your next project starts here.
          </p>
          <Link
            href="/signup"
            className="btn-glow inline-flex items-center gap-2 rounded-xl px-8 py-4 bg-gradient-to-r from-primary to-accent font-semibold text-white"
          >
            Get started free <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </section>

      <footer className="border-t border-white/10 py-10 px-4 text-center text-sm text-white/40">
        <p>© {new Date().getFullYear()} DevConnect. Made in Canada 🍁 · Hosted on Canadian infrastructure.</p>
      </footer>
    </main>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      className="text-center max-w-2xl mx-auto"
    >
      <div className="text-sm font-semibold text-accent uppercase tracking-wider mb-3">{eyebrow}</div>
      <h2 className="font-display font-extrabold text-4xl sm:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-white/60">{subtitle}</p>}
    </motion.div>
  );
}