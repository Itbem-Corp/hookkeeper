"use client"
import { useEffect, useState, use } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Copy,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2,
  AlertTriangle,
  Activity,
} from "lucide-react"
import { api, Endpoint, Event } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { EventTimelineSkeleton } from "@/components/ui/skeleton"

// Status badge component
function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    success: { bg: "bg-emerald-500/20", text: "text-emerald-400", label: "Success" },
    failed: { bg: "bg-red-500/20", text: "text-red-400", label: "Failed" },
    pending: { bg: "bg-yellow-500/20", text: "text-yellow-500", label: "Pending" },
    retrying: { bg: "bg-primary/20", text: "text-primary", label: "Retrying" },
  }

  const { bg, text, label } = config[status] || config.pending

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${text.replace("text-", "bg-")}`} />
      {label}
    </span>
  )
}

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

function formatRelative(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  return `${diffDays}d ago`
}

// Event row with expandable details
function EventRow({
  event,
  onToggle,
  isExpanded,
  onRetry,
  isRetrying,
  onCopy,
  copiedId,
}: {
  event: Event
  onToggle: () => void
  isExpanded: boolean
  onRetry: () => void
  isRetrying: boolean
  onCopy: (text: string, key: string) => void
  copiedId: string | null
}) {
  return (
    <div className="border-b border-slate-800 last:border-0">
      {/* Event Summary Row */}
      <div
        className="px-4 md:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 cursor-pointer hover:bg-slate-800/30 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
          <StatusBadge status={event.status} />
          <div className="text-sm min-w-0">
            <span className="text-slate-200 font-mono">{event.response_status || "—"}</span>
            {event.latency_ms !== null && (
              <span className="text-slate-400 ml-2 md:ml-3 text-xs md:text-sm">
                {event.latency_ms}ms
              </span>
            )}
          </div>
          {event.retry_count > 0 && (
            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded shrink-0">
              Retry #{event.retry_count}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="text-xs text-slate-400 text-right shrink-0">
            <div className="hidden sm:block">{formatDate(event.received_at)}</div>
            <div className="sm:hidden">{formatRelative(event.received_at)}</div>
          </div>

          {event.status === "failed" && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onRetry()
              }}
              disabled={isRetrying}
              className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors text-sm min-h-[36px] shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Retry</span>
            </button>
          )}

          <button className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0">
            <ChevronDown
              className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="px-4 md:px-6 pb-4 md:pb-6 space-y-4 bg-slate-900/30">
          <div className="text-xs text-slate-400">
            Event ID:{" "}
            <button
              onClick={() => onCopy(event.id, `event-${event.id}`)}
              className="font-mono text-slate-300 hover:text-primary transition-colors"
            >
              {event.id}
              {copiedId === `event-${event.id}` && (
                <span className="ml-2 text-success">Copied!</span>
              )}
            </button>
          </div>

          {/* Request Headers */}
          {Object.keys(event.request_headers || {}).length > 0 && (
            <div>
              <div className="text-xs font-medium text-slate-400 mb-2">Request Headers</div>
              <div className="bg-slate-800/50 rounded-lg p-3 font-mono text-xs overflow-x-auto">
                {Object.entries(event.request_headers).map(([key, value]) => (
                  <div key={key} className="text-slate-300">
                    <span className="text-primary">{key}</span>: {String(value)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Request Body */}
          {event.request_body && (
            <div>
              <div className="text-xs font-medium text-slate-400 mb-2">Request Body</div>
              <div className="bg-slate-800/50 rounded-lg p-3 font-mono text-xs overflow-x-auto max-h-48">
                <pre className="text-slate-300 whitespace-pre-wrap break-all">
                  {typeof event.request_body === "string"
                    ? event.request_body.length > 2000
                      ? event.request_body.substring(0, 2000) + "..."
                      : event.request_body
                    : JSON.stringify(event.request_body, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* Response Body */}
          {event.response_body && (
            <div>
              <div className="text-xs font-medium text-slate-400 mb-2">
                Response Body ({event.response_status})
              </div>
              <div className="bg-slate-800/50 rounded-lg p-3 font-mono text-xs overflow-x-auto max-h-48">
                <pre className="text-slate-300 whitespace-pre-wrap break-all">
                  {event.response_body.length > 2000
                    ? event.response_body.substring(0, 2000) + "..."
                    : event.response_body}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function EndpointDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()

  const [endpoint, setEndpoint] = useState<Endpoint | null>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null)
  const [retrying, setRetrying] = useState<Record<string, boolean>>({})
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  useEffect(() => {
    loadData()
  }, [id])

  async function loadData() {
    try {
      const [endpointData, eventsData] = await Promise.all([api.getEndpoint(id), api.getEvents(id)])
      setEndpoint(endpointData.endpoint)
      setEvents(eventsData.events)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load endpoint")
    } finally {
      setLoading(false)
    }
  }

  async function copyToClipboard(text: string, key: string) {
    await navigator.clipboard.writeText(text)
    setCopiedId(key)
    setTimeout(() => setCopiedId(null), 2000)
  }

  function toggleEventDetails(eventId: string) {
    setExpandedEvent((prev) => (prev === eventId ? null : eventId))
  }

  async function handleRetry(eventId: string) {
    setRetrying((prev) => ({ ...prev, [eventId]: true }))
    try {
      await api.retryEvent(id, eventId)
      setTimeout(loadData, 1000)
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to retry event")
    } finally {
      setRetrying((prev) => ({ ...prev, [eventId]: false }))
    }
  }

  async function handleDelete() {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      setTimeout(() => setDeleteConfirm(false), 3000)
      return
    }
    try {
      await api.deleteEndpoint(id)
      router.push("/dashboard/endpoints")
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete endpoint")
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/endpoints"
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="h-8 bg-slate-800 rounded w-48 animate-pulse" />
        </div>
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 animate-pulse">
          <div className="h-6 bg-slate-800 rounded w-1/3 mb-4" />
          <div className="h-4 bg-slate-800 rounded w-1/2 mb-6" />
          <div className="h-32 bg-slate-800/50 rounded-lg" />
        </div>
      </div>
    )
  }

  // Error state
  if (error || !endpoint) {
    return (
      <div className="space-y-6">
        <Link
          href="/dashboard/endpoints"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to endpoints
        </Link>
        <div className="bg-error/10 border border-error/20 rounded-xl p-6 md:p-8 text-center">
          <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Endpoint not found</h2>
          <p className="text-slate-400 mb-6">{error || "This endpoint may have been deleted"}</p>
          <Button onClick={() => router.push("/dashboard/endpoints")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Endpoints
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 md:gap-4">
          <Link
            href="/dashboard/endpoints"
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2 md:gap-3 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold">{endpoint.name}</h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
                  endpoint.is_active
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-slate-700 text-slate-400"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    endpoint.is_active ? "bg-emerald-500" : "bg-slate-500"
                  }`}
                />
                {endpoint.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1 hidden sm:block">{endpoint.target_url}</p>
          </div>
        </div>

        <button
          onClick={handleDelete}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-colors text-sm min-h-[44px] ${
            deleteConfirm
              ? "bg-error text-white"
              : "bg-slate-800 hover:bg-error/20 text-slate-400 hover:text-error"
          }`}
        >
          <Trash2 className="w-4 h-4" />
          {deleteConfirm ? "Click to confirm" : "Delete"}
        </button>
      </div>

      {/* Webhook URL Card */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6">
        <div className="flex items-center gap-2 text-sm font-medium mb-3">
          <span>Webhook URL</span>
          <span className="text-slate-400 hidden sm:inline">— Send webhooks here to monitor</span>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch gap-3">
          <div className="flex-1 p-3 md:p-4 bg-slate-800/50 rounded-lg border border-slate-700 overflow-x-auto">
            <code className="text-primary text-sm md:text-base whitespace-nowrap">{endpoint.url}</code>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => copyToClipboard(endpoint.url, "webhook-url")}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors min-h-[48px]"
            >
              {copiedId === "webhook-url" ? (
                <>
                  <CheckCircle className="w-4 h-4 text-success" />
                  <span className="hidden sm:inline">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span className="hidden sm:inline">Copy</span>
                </>
              )}
            </button>
            <a
              href={endpoint.target_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors min-h-[48px]"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Test URL</span>
            </a>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold">{events.length}</div>
          <div className="text-sm text-slate-400">Total Events</div>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400">
            {events.filter((e) => e.status === "success").length}
          </div>
          <div className="text-sm text-slate-400">Successful</div>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-red-400">
            {events.filter((e) => e.status === "failed").length}
          </div>
          <div className="text-sm text-slate-400">Failed</div>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-slate-400">
            {events.length > 0
              ? Math.round(
                  events.reduce((sum, e) => sum + (e.latency_ms || 0), 0) / events.length
                )
              : 0}
            ms
          </div>
          <div className="text-sm text-slate-400">Avg Latency</div>
        </div>
      </div>

      {/* Event Timeline */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 md:px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base md:text-lg font-semibold">Event Timeline</h2>
          <span className="text-sm text-slate-400">
            {events.length} event{events.length !== 1 ? "s" : ""}
          </span>
        </div>

        {events.length === 0 ? (
          <div className="p-8 md:p-12 text-center">
            <Clock className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-2">No events yet</p>
            <p className="text-slate-500 text-sm">Send a test webhook to your endpoint URL to see it here</p>
          </div>
        ) : (
          <div>
            {events.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                onToggle={() => toggleEventDetails(event.id)}
                isExpanded={expandedEvent === event.id}
                onRetry={() => handleRetry(event.id)}
                isRetrying={retrying[event.id] || false}
                onCopy={copyToClipboard}
                copiedId={copiedId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}