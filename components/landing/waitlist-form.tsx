"use client";

import * as React from "react";
import { CheckCircle2, Loader2, Mail, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function WaitlistForm({ className }: { className?: string }) {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = React.useState("");

  const validateEmail = React.useCallback((value: string) => {
    const normalized = value.trim().toLowerCase();

    if (!normalized) {
      return "Enter your email to join the waitlist.";
    }

    if (!EMAIL_REGEX.test(normalized)) {
      return "Use a valid work email, for example you@company.com.";
    }

    return "";
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalized = email.trim().toLowerCase();
    const nextError = validateEmail(normalized);

    if (nextError) {
      setStatus("error");
      setError(nextError);
      setMessage("");
      return;
    }

    setStatus("loading");
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalized }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus("error");
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setMessage(data.message || "You're on the list. We will reach out before launch.");
      setEmail("");
    } catch {
      setStatus("error");
      setError("Network hiccup. Please try again in a minute.");
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setEmail(nextValue);

    if (status === "error") {
      setError(validateEmail(nextValue));
    }

    if (status === "success") {
      setStatus("idle");
      setMessage("");
    }
  };

  return (
    <div className={cn("rounded-3xl border border-white/10 bg-slate-950/70 p-4 shadow-2xl shadow-primary/10 backdrop-blur xl:p-5", className)}>
      <div className="flex flex-col gap-4 rounded-[calc(1.5rem-1px)] bg-slate-900/80 p-4 sm:p-5">
        <div className="flex flex-col gap-2 text-left">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Early access
          </div>
          <p className="text-sm text-slate-300 sm:text-base">
            Join founders already replacing silent webhook failures with clear alerts.
          </p>
        </div>

        {status === "success" ? (
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5 text-left">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-300">You&apos;re in.</p>
                <p className="mt-1 text-sm text-emerald-100/90">{message}</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <Input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  aria-label="Email address"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "waitlist-error" : undefined}
                  placeholder="you@company.com"
                  value={email}
                  onChange={handleChange}
                  onBlur={() => setError(validateEmail(email))}
                  className="h-12 rounded-2xl border-slate-700 bg-slate-950 pl-11 text-sm text-slate-50 placeholder:text-slate-500 focus-visible:ring-primary/60"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={status === "loading"}
                className="h-12 rounded-2xl px-6 text-sm font-semibold shadow-lg shadow-primary/20"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving your spot...
                  </>
                ) : (
                  "Join the waitlist"
                )}
              </Button>
            </div>

            <div className="flex min-h-6 items-center justify-between gap-3 text-left">
              <div>
                {error ? (
                  <p id="waitlist-error" className="text-sm text-rose-400">
                    {error}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">No spam, just launch updates and a private beta invite.</p>
                )}
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">Takes 10 seconds</p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
