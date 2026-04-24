"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  Clock,
  LineChart,
  Plus,
  Server,
  ShieldCheck,
  Webhook,
  Zap,
} from "lucide-react";
import { WaitlistForm } from "@/components/landing/waitlist-form";

const features = [
  {
    icon: Bell,
    title: "Webhook alerts that actually help",
    description: "Email + Slack the moment a Stripe event fails. Not a flood of noisy pings — just the context you need to fix it fast.",
    color: "emerald",
  },
  {
    icon: LineChart,
    title: "Delivery timeline your whole team reads",
    description: "Every webhook attempt, response code, and latency spike in one scrollable feed. No more screenshot debugging.",
    color: "blue",
  },
  {
    icon: Clock,
    title: "Automatic retries with backoff",
    description: "HookKeeper retries failed deliveries while you sleep — 3 attempts over 5min, 15min, 1hr so your billing stays intact.",
    color: "violet",
  },
  {
    icon: Server,
    title: "One URL to rule them all",
    description: "Give Stripe one endpoint. Swap your app behind it anytime. HookKeeper holds the stable URL so you don't reconfigure Stripe.",
    color: "amber",
  },
  {
    icon: ShieldCheck,
    title: "Payload capture without the mess",
    description: "See what Stripe sent, what your app returned, and the full diff — without grep-ing through server logs.",
    color: "emerald",
  },
  {
    icon: Zap,
    title: "Sub-60s incident catch",
    description: "Failures surface in under a minute, not hours later when a customer emails complaining about a missing invoice.",
    color: "blue",
  },
];

const pricing = [
  {
    plan: "Free",
    price: "0",
    highlight: "2 endpoints, no credit card",
    description: "Validate your Stripe webhook setup. Enough to confirm it works before going live.",
    featured: false,
  },
  {
    plan: "Hobby",
    price: "2",
    highlight: "5 endpoints, 7-day retry",
    description: "Side projects and small SaaS that need more than free tier but don't want enterprise pricing.",
    featured: false,
  },
  {
    plan: "Pro",
    price: "9",
    highlight: "10 endpoints, email alerts, priority retries",
    description: "The sweet spot — indie hackers running real billing who need reliability without the enterprise contract.",
    featured: true,
  },
  {
    plan: "Team",
    price: "29",
    highlight: "50 endpoints, Slack, 3 team members",
    description: "Small SaaS teams that need multi-user access, Slack integration, and enough headroom to grow.",
    featured: false,
  },
  {
    plan: "Business",
    price: "99",
    highlight: "Custom endpoints, SLA, support",
    description: "Teams running mission-critical billing who can't afford unmonitored failures.",
    featured: false,
  },
];

const faqs = [
  {
    question: "Does this replace Stripe's own dashboard?",
    answer:
      "No. Stripe's dashboard is great for seeing what they sent. HookKeeper is for knowing when your app failed to receive it, why, and what to do next.",
  },
  {
    question: "What happens to webhook events if my app goes down?",
    answer:
      "HookKeeper queues them and retries on your behalf. When your app comes back up, the events still get delivered — billing doesn't skip a beat.",
  },
  {
    question: "Can I use this for GitHub webhooks too, or only Stripe?",
    answer:
      "Stripe is first today, GitHub is next on the roadmap. We're starting with billing because that's where failures cost the most.",
  },
  {
    question: "What's the catch with the free tier?",
    answer:
      "No catch. Free tier has 2 endpoints, no credit card required, and it doesn't time out. It's genuinely free — we built it so you can validate the setup before committing.",
  },
  {
    question: "How does pricing scale if I add more endpoints?",
    answer:
      "Per endpoint, not per seat. Add more monitored URLs as your product grows. The Team plan handles 50 endpoints, Business is custom for anything larger.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0c0c14] text-slate-100">
      {/* NAV */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-[#0c0c14]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 ring-1 ring-violet-500/30">
              <Webhook className="h-4 w-4 text-violet-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">HookKeeper</p>
              <p className="text-[11px] text-slate-500">Webhook monitoring</p>
            </div>
          </a>

          <div className="hidden items-center gap-8">
            <a href="#how" className="text-sm text-slate-400 hover:text-white transition-colors">How it works</a>
            <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="text-sm text-slate-400 hover:text-white transition-colors">Pricing</a>
          </div>

          <div className="flex items-center gap-3">
            <a href="#waitlist" className="rounded-xl bg-white text-slate-900 px-4 py-2 text-sm font-semibold hover:bg-slate-100 transition-colors">
              Get early access
            </a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative pt-32 pb-24 px-6">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[60rem] h-[40rem] bg-gradient-to-b from-violet-500/[0.08] to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[40rem] h-[20rem] bg-fuchsia-500/[0.04] rounded-full blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-6xl">
          <div className="grid gap-16 lg:grid-cols-[1fr_1fr] lg:gap-20 items-start">
            {/* LEFT */}
            <div className="pt-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Private beta open
              </div>

              <h1 className="mt-8 text-5xl lg:text-6xl font-semibold leading-[1.05] text-white tracking-tight">
                Your Stripe webhooks deserve someone watching.
                <span className="block mt-3 text-violet-400">Beats checking logs at 2am.</span>
              </h1>

              <p className="mt-6 text-lg leading-relaxed text-slate-400 max-w-xl">
                HookKeeper catches failed Stripe webhook deliveries, retries them automatically, and alerts you before a missed payment becomes a customer support nightmare.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#waitlist" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-slate-900 px-6 py-3 text-sm font-semibold hover:bg-slate-100 transition-colors">
                  Start for free
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#how" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 text-slate-300 px-6 py-3 text-sm font-medium hover:border-white/20 transition-colors">
                  See how it works
                </a>
              </div>

              <div className="mt-10 flex items-center gap-6 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" />
                  No credit card
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" />
                  5-min setup
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" />
                  Free tier forever
                </div>
              </div>
            </div>

            {/* RIGHT - Dashboard Preview */}
            <div className="relative hidden lg:block">
              <div className="absolute -inset-4 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/5 to-transparent rounded-3xl blur-2xl" />
              <div className="relative rounded-2xl border border-white/10 bg-[#111120] overflow-hidden shadow-2xl">
                {/* Window chrome */}
                <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3 bg-[#0e0e1a]">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                    <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                    <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="flex-1 text-center text-[11px] text-slate-500 font-mono">app.hookkeeper.com/dashboard</div>
                </div>
                {/* Dashboard content */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="text-base font-semibold text-white">Endpoints</h3>
                      <p className="text-xs text-slate-500 mt-0.5">4 active · 1 failing</p>
                    </div>
                    <button className="flex items-center gap-1.5 rounded-lg bg-violet-500/20 text-violet-400 px-3 py-1.5 text-xs font-medium hover:bg-violet-500/30 transition-colors">
                      <Plus className="h-3.5 w-3.5" />
                      New endpoint
                    </button>
                  </div>

                  {/* Endpoint cards */}
                  {[
                    { name: "stripe-billing-prod", status: "fail", code: "500", time: "8s ago", retrying: true },
                    { name: "github-actions-deploy", status: "ok", code: "200", time: "2m ago" },
                    { name: "clerk-user-events", status: "ok", code: "202", time: "14m ago" },
                    { name: "resend-webhook-events", status: "ok", code: "200", time: "1h ago" },
                  ].map((ep, i) => (
                    <div key={i} className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${ep.status === "ok" ? "bg-emerald-500" : "bg-rose-500 animate-pulse"}`} />
                        <div>
                          <p className="text-sm font-medium text-white">{ep.name}</p>
                          <p className="text-xs text-slate-500">{ep.time}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {ep.retrying && (
                          <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full font-medium">RETRYING</span>
                        )}
                        <span className={`text-xs font-mono px-2 py-0.5 rounded ${ep.status === "ok" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                          {ep.code}
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Event feed */}
                  <div className="mt-5 pt-5 border-t border-white/[0.06]">
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-3">Recent events</p>
                    {[
                      { event: "invoice.payment_failed", ep: "stripe-billing-prod", code: "500", time: "8s" },
                      { event: "checkout.session.completed", ep: "stripe-billing-prod", code: "200", time: "12m" },
                      { event: "push", ep: "github-actions-deploy", code: "200", time: "2m" },
                    ].map((ev, i) => (
                      <div key={i} className="flex items-center gap-3 py-2 border-b border-white/[0.03] last:border-0">
                        <div className={`w-1.5 h-1.5 rounded-full mt-0.5 ${ev.code === "200" ? "bg-emerald-500" : "bg-rose-500"}`} />
                        <div className="flex-1">
                          <p className="text-xs font-mono text-slate-300">{ev.event}</p>
                          <p className="text-[10px] text-slate-600">{ev.ep} · {ev.time} ago</p>
                        </div>
                        <span className={`text-[10px] font-mono ${ev.code === "200" ? "text-emerald-500" : "text-rose-500"}`}>{ev.code}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="border-t border-white/[0.06] py-24 px-6 bg-gradient-to-b from-transparent via-[#0e0e1a]/50 to-transparent">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">How it works</p>
            <h2 className="mt-3 text-4xl font-semibold text-white tracking-tight">Three steps to Stripe peace of mind</h2>
            <p className="mt-3 text-slate-400">From zero to monitored in under five minutes.</p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {[
              {
                step: "01",
                title: "Create your first endpoint",
                description: "HookKeeper gives you a unique URL — like a stable phone number for Stripe. This is the address you give Stripe, not your app.",
                detail: "Your app URL can change. HookKeeper's endpoint stays the same.",
                icon: Plus,
              },
              {
                step: "02",
                title: "Point Stripe at your HookKeeper URL",
                description: "In your Stripe dashboard, replace your current webhook URL with the one HookKeeper gave you. Your app stays behind HookKeeper.",
                detail: "No downtime, no reconfiguration of your app.",
                icon: ArrowRight,
              },
              {
                step: "03",
                title: "Get alerts when things break",
                description: "If Stripe sends an event and your app doesn't respond with 200, HookKeeper catches it, retries, and tells you what happened.",
                detail: "Email or Slack — depending on your plan.",
                icon: Bell,
              },
            ].map((item) => (
              <div key={item.step} className="group relative rounded-2xl border border-white/[0.08] bg-[#0e0e1a] p-7 hover:border-violet-500/30 transition-colors">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/20">
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-500">Step {item.step}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-slate-400 leading-relaxed">{item.description}</p>
                <div className="mt-4 pt-4 border-t border-white/[0.06]">
                  <p className="text-sm text-slate-500">💡 {item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="border-t border-white/[0.06] py-24 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">Features</p>
            <h2 className="mt-3 text-4xl font-semibold text-white tracking-tight">Built for indie hackers, not enterprise sales calls</h2>
            <p className="mt-3 text-slate-400">Every feature earns its place by making billing failures less likely or easier to fix.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="group rounded-2xl border border-white/[0.08] bg-[#0e0e1a] p-6 hover:border-white/[0.15] transition-colors">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${
                  feature.color === "emerald" ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20" :
                  feature.color === "blue" ? "bg-blue-500/10 text-blue-400 ring-blue-500/20" :
                  feature.color === "violet" ? "bg-violet-500/10 text-violet-400 ring-violet-500/20" :
                  feature.color === "amber" ? "bg-amber-500/10 text-amber-400 ring-amber-500/20" :
                  "bg-slate-500/10 text-slate-400 ring-slate-500/20"
                }`}>
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section className="border-t border-white/[0.06] py-20 px-6 bg-[#0e0e1a]/50">
        <div className="mx-auto max-w-6xl">
          <p className="text-center text-sm text-slate-500 mb-10">Trusted by indie hackers and small SaaS teams who can't afford billing surprises.</p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-slate-600 text-sm">
            <span>Stripe native</span>
            <span>·</span>
            <span>2-minute setup</span>
            <span>·</span>
            <span>No infrastructure to manage</span>
            <span>·</span>
            <span>From $0/mo</span>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="border-t border-white/[0.06] py-24 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">Pricing</p>
            <h2 className="mt-3 text-4xl font-semibold text-white tracking-tight">Start free. Grow when you're ready.</h2>
            <p className="mt-3 text-slate-400">No seat math. No feature gates buried in fine print. Just pricing that makes sense for indie builders.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {pricing.map((tier) => (
              <div key={tier.plan} className={`relative rounded-2xl border p-6 transition-colors ${
                tier.featured
                  ? "border-violet-500/40 bg-gradient-to-b from-violet-500/10 to-[#0e0e1a] shadow-xl shadow-violet-500/10"
                  : "border-white/[0.08] bg-[#0e0e1a] hover:border-white/[0.15]"
              }`}>
                {tier.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-violet-500 text-white text-xs font-semibold px-3 py-1">Most popular</span>
                  </div>
                )}
                <div>
                  <h3 className="text-base font-semibold text-white">{tier.plan}</h3>
                  <p className="mt-1 text-xs text-slate-500">{tier.highlight}</p>
                </div>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-white">${tier.price}</span>
                  <span className="text-sm text-slate-500">/mo</span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-400">{tier.description}</p>
                <a href="#waitlist" className={`mt-6 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  tier.featured
                    ? "bg-white text-slate-900 hover:bg-slate-100"
                    : "border border-white/10 text-slate-300 hover:border-white/20 hover:bg-white/[0.03]"
                }`}>
                  {tier.plan === "Free" ? "Start free" : "Get started"}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-white/[0.06] py-24 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-16 lg:grid-cols-[0.6fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">FAQ</p>
              <h2 className="mt-3 text-4xl font-semibold text-white tracking-tight">Questions we actually get asked</h2>
              <p className="mt-4 text-slate-400 leading-relaxed">
                If we missed something, join the waitlist and ask us directly.
              </p>
            </div>
            <div className="space-y-3">
              {faqs.map((faq) => (
                <FAQItem key={faq.question} {...faq} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WAITLIST */}
      <section id="waitlist" className="border-t border-white/[0.06] py-24 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="relative rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#111120] via-[#0e0e1a] to-[#0c0c14] overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.12),transparent_60%)]" />
            <div className="relative p-10 lg:p-16">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">Early access</p>
                <h2 className="mt-4 text-4xl font-semibold text-white tracking-tight">
                  Skip the billing headache.<br />
                  <span className="text-violet-400">Start monitoring in 5 minutes.</span>
                </h2>
                <p className="mt-4 text-slate-400 leading-relaxed">
                  Join the waitlist. We open spots in batches so we can give each early user proper support. Free tier is already live — no credit card needed.
                </p>
                <div className="mt-8">
                  <WaitlistForm />
                </div>
                <p className="mt-4 text-xs text-slate-600">By joining you agree to receive occasional product updates. Unsubscribe anytime.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.06] py-10 px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/20">
              <Webhook className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-300">HookKeeper</p>
              <p className="text-xs">Webhook monitoring for indie hackers</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#0e0e1a] overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
      >
        <span className="text-sm font-medium text-white">{question}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-200 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <p className="px-6 pb-4 text-sm leading-relaxed text-slate-400">{answer}</p>
        </div>
      </div>
    </div>
  );
}