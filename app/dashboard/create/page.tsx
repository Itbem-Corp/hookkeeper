"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  PlusCircle,
  Copy,
  CheckCircle,
  ExternalLink,
  XCircle,
  Loader2,
  Link2,
  Mail,
  MessageSquare,
  Check,
  ArrowRight,
  Sparkles,
} from "lucide-react"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

interface Step {
  id: number
  title: string
  description: string
}

const steps: Step[] = [
  { id: 1, title: "Basic Info", description: "Name your endpoint" },
  { id: 2, title: "Target URL", description: "Where to forward webhooks" },
  { id: 3, title: "Review", description: "Confirm and create" },
]

export default function CreateEndpointPage() {
  const router = useRouter()
  const { toast } = useToast()

  // Form state
  const [name, setName] = useState("")
  const [targetUrl, setTargetUrl] = useState("")
  const [alertEmail, setAlertEmail] = useState("")
  const [alertSlack, setAlertSlack] = useState("")

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [urlError, setUrlError] = useState<string | null>(null)
  const [createdEndpoint, setCreatedEndpoint] = useState<{
    id: string
    url: string
    target_url: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  // Multi-step form state
  const [currentStep, setCurrentStep] = useState(1)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setUrlError(null)

    if (!targetUrl) {
      setError("Target URL is required")
      return
    }

    // Validate URL
    try {
      const url = new URL(targetUrl)
      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("URL must use HTTP or HTTPS protocol")
      }
    } catch {
      setUrlError("Please enter a valid URL (e.g., https://your-server.com/webhook)")
      return
    }

    setLoading(true)
    try {
      const endpoint = await api.createEndpoint({
        target_url: targetUrl,
        name: name || undefined,
      })
      setCreatedEndpoint(endpoint)
      toast({
        title: "Endpoint created",
        description: "Your webhook endpoint is ready to use.",
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create endpoint")
    } finally {
      setLoading(false)
    }
  }

  async function copyToClipboard(text: string) {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    toast({
      description: "Copied to clipboard!",
    })
    setTimeout(() => setCopied(false), 2000)
  }

  function nextStep() {
    if (currentStep === 2 && !targetUrl) {
      setUrlError("Target URL is required")
      return
    }
    setCurrentStep((prev) => Math.min(prev + 1, 3))
  }

  function prevStep() {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  // Success state
  if (createdEndpoint) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          href="/dashboard/endpoints"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to endpoints
        </Link>

        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 md:p-8 text-center">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Endpoint Created!</h1>
          <p className="text-slate-400 mb-8">
            Your new webhook endpoint is ready. Copy the URL below and configure it in your webhook
            provider.
          </p>

          <div className="bg-slate-800/50 rounded-xl p-4 md:p-6 text-left space-y-4">
            <div>
              <div className="text-sm text-slate-400 mb-2">Your Webhook URL</div>
              <div className="flex flex-col sm:flex-row items-stretch gap-3">
                <div className="flex-1 p-3 md:p-4 bg-slate-900 rounded-lg border border-slate-700 overflow-x-auto">
                  <code className="text-primary text-sm md:text-base break-all">{createdEndpoint.url}</code>
                </div>
                <Button
                  onClick={() => copyToClipboard(createdEndpoint.url)}
                  size="lg"
                  className="min-h-[48px]"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="border-t border-slate-700 pt-4">
              <div className="text-sm text-slate-400 mb-2">Forwarding to</div>
              <div className="text-sm text-slate-300">{createdEndpoint.target_url}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <Button variant="outline" onClick={() => router.push("/dashboard/endpoints")}>
              View Endpoints
            </Button>
            <Button
              onClick={() => {
                setCreatedEndpoint(null)
                setName("")
                setTargetUrl("")
                setAlertEmail("")
                setAlertSlack("")
                setCurrentStep(1)
              }}
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Create Another
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <Link
        href="/dashboard/endpoints"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to endpoints
      </Link>

      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Create Endpoint</h1>
        <p className="text-slate-400 mt-1">Create a new webhook endpoint to start monitoring</p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center justify-between gap-2">
        {steps.map((step) => (
          <div key={step.id} className="flex-1 flex items-center">
            <button
              onClick={() => step.id < currentStep && setCurrentStep(step.id)}
              disabled={step.id > currentStep}
              className={`flex items-center gap-2 w-full ${
                step.id === currentStep
                  ? "text-primary"
                  : step.id < currentStep
                  ? "text-slate-300 hover:text-white cursor-pointer"
                  : "text-slate-500 cursor-not-allowed"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 ${
                  step.id < currentStep
                    ? "bg-primary text-white"
                    : step.id === currentStep
                    ? "bg-primary/20 text-primary border-2 border-primary"
                    : "bg-slate-800 text-slate-500"
                }`}
              >
                {step.id < currentStep ? <Check className="w-4 h-4" /> : step.id}
              </div>
              <span className="hidden sm:inline text-sm font-medium">{step.title}</span>
            </button>
            {step.id < steps.length && (
              <div
                className={`h-0.5 flex-1 mx-2 ${
                  step.id < currentStep ? "bg-primary" : "bg-slate-800"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6 space-y-6">
        {/* Error banner */}
        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
            <XCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm flex-1">{error}</span>
          </div>
        )}

        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-2">
                Endpoint Name <span className="text-slate-500 ml-1">(optional)</span>
              </label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Stripe Payments, GitHub Actions"
                className="min-h-[48px]"
              />
              <p className="mt-2 text-xs text-slate-500">A friendly name to identify this endpoint</p>
            </div>

            <div className="flex justify-end">
              <Button type="button" onClick={nextStep}>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Target URL */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <label htmlFor="targetUrl" className="block text-sm font-medium mb-2">
                Target URL <span className="text-red-400">*</span>
              </label>
              <Input
                id="targetUrl"
                type="url"
                value={targetUrl}
                onChange={(e) => {
                  setTargetUrl(e.target.value)
                  setUrlError(null)
                }}
                placeholder="https://your-server.com/webhook"
                required
                className={`min-h-[48px] ${
                  urlError ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""
                }`}
              />
              {urlError && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                  <XCircle className="w-3 h-3" />
                  {urlError}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-500">Where HookKeeper will forward received webhooks</p>
            </div>

            {/* Alert Settings */}
            <div className="border-t border-slate-800 pt-6">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Alert Settings <span className="text-slate-500">(optional)</span>
              </h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="alertEmail" className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    Email for alerts
                  </label>
                  <Input
                    id="alertEmail"
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[48px]"
                  />
                </div>
                <div>
                  <label htmlFor="alertSlack" className="flex items-center gap-2 text-sm font-medium mb-2">
                    <MessageSquare className="w-4 h-4 text-slate-400" />
                    Slack webhook URL
                  </label>
                  <Input
                    id="alertSlack"
                    type="url"
                    value={alertSlack}
                    onChange={(e) => setAlertSlack(e.target.value)}
                    placeholder="https://hooks.slack.com/services/..."
                    className="min-h-[48px]"
                  />
                  <p className="mt-2 text-xs text-slate-500">Get alerts in your Slack channel when webhooks fail</p>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="ghost" onClick={prevStep}>
                Back
              </Button>
              <Button type="button" onClick={nextStep}>
                Review
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="bg-slate-800/30 rounded-xl p-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Link2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium">{name || "Unnamed Endpoint"}</div>
                  <div className="text-sm text-slate-400 truncate">{targetUrl}</div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6">
              <h3 className="text-sm font-medium mb-4">How it works</h3>
              <div className="space-y-3 text-sm text-slate-400">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs text-primary font-medium">1</span>
                  </div>
                  <p>You&apos;ll get a unique webhook URL to configure in your webhook provider</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs text-primary font-medium">2</span>
                  </div>
                  <p>HookKeeper receives the webhooks and forwards them to your target URL</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs text-primary font-medium">3</span>
                  </div>
                  <p>You&apos;ll be alerted if anything goes wrong</p>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="ghost" onClick={prevStep}>
                Back
              </Button>
              <Button type="submit" disabled={loading} className="min-w-[140px]">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Create Endpoint
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}