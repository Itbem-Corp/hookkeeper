"use client"
import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import {
  Bell,
  XCircle,
  CheckCircle,
  Clock,
  RefreshCw,
  Filter,
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  Activity,
} from "lucide-react"
import { api, Endpoint, Event } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { NoAlerts } from "@/components/ui/empty-state"
import { StatsCardSkeleton } from "@/components/ui/skeleton"

interface AlertEvent {
  event: Event
  endpoint: Endpoint
}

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
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}
    >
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

// Filter tab component
function FilterTab({
  label,
  count,
  active,
  onClick,
  variant = "default",
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
  variant?: "default" | "error" | "warning"
}) {
  const colors = {
    default: active ? "border-primary/50 bg-primary/5" : "border-slate-800 hover:border-slate-700",
    error: active ? "border-error/50 bg-error/5" : "border-slate-800 hover:border-error/20",
    warning: active ? "border-primary/50 bg-primary/5" : "border-slate-800 hover:border-primary/20",
  }

  const iconColors = {
    default: "bg-slate-800",
    error: "bg-error/10",
    warning: "bg-primary/10",
  }

  const iconTextColors = {
    default: "text-slate-400",
    error: "text-error",
    warning: "text-primary",
  }

  const countColors = {
    default: "text-foreground",
    error: "text-error",
    warning: "text-primary",
  }

  return (
    <button
      onClick={onClick}
      className={`bg-slate-900/50 border rounded-xl p-3 md:p-4 text-left transition-all min-w-[100px] ${colors[variant]}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center ${iconColors[variant]}`}>
          <Bell className={`w-4 h-4 ${iconTextColors[variant]}`} />
        </div>
      </div>
      <div className={`text-xl md:text-2xl font-bold ${countColors[variant]}`}>{count}</div>
      <div className="text-xs md:text-sm text-slate-400">{label}</div>
    </button>
  )
}

// Alert card for mobile view
function AlertCard({
  alert,
  onRetry,
  isRetrying,
  onExpand,
  isExpanded,
}: {
  alert: AlertEvent
  onRetry: () => void
  isRetrying: boolean
  onExpand: () => void
  isExpanded: boolean
}) {
  const { event, endpoint } = alert

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              event.status === "failed" ? "bg-error/10" : "bg-primary/10"
            }`}
          >
            {event.status === "failed" ? (
              <XCircle className="w-5 h-5 text-error" />
            ) : (
              <RefreshCw className="w-5 h-5 text-primary animate-spin" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <Link
              href={`/dashboard/endpoints/${endpoint.id}`}
              className="font-medium hover:text-primary transition-colors block truncate"
            >
              {endpoint.name}
            </Link>
            <div className="text-sm text-slate-400 truncate">{endpoint.target_url}</div>
          </div>
          <StatusBadge status={event.status} />
        </div>

        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="text-right">
            <div className="text-sm text-slate-200 font-mono">{event.response_status || "—"}</div>
            <div className="text-xs text-slate-400">{formatRelative(event.received_at)}</div>
          </div>

          <div className="flex items-center gap-2">
            {event.status === "failed" && (
              <button
                onClick={onRetry}
                disabled={isRetrying}
                className="flex items-center gap-1 px-3 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors text-sm min-h-[40px]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? "animate-spin" : ""}`} />
                Retry
              </button>
            )}
            <button
              onClick={onExpand}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-slate-800 pt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-slate-400 mb-1">Event ID</div>
              <div className="font-mono text-xs text-slate-300 truncate">{event.id}</div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Latency</div>
              <div className="text-slate-300">
                {event.latency_ms !== null ? `${event.latency_ms}ms` : "—"}
              </div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Retry Count</div>
              <div className="text-slate-300">{event.retry_count}</div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Response</div>
              <div className="text-slate-300 font-mono">{event.response_status || "—"}</div>
            </div>
          </div>
          <Link
            href={`/dashboard/endpoints/${endpoint.id}`}
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 transition-colors"
          >
            View endpoint details
          </Link>
        </div>
      )}
    </div>
  )
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<"all" | "failed" | "retrying">("all")
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null)
  const [retrying, setRetrying] = useState<Record<string, boolean>>({})

  useEffect(() => {
    loadAlerts()
  }, [])

  async function loadAlerts() {
    try {
      const endpointsData = await api.getEndpoints()
      const alertsData: AlertEvent[] = []

      // Collect all failed/retrying events
      for (const endpoint of endpointsData.endpoints) {
        try {
          const eventsData = await api.getEvents(endpoint.id)
          const failedEvents = eventsData.events.filter(
            (e) => e.status === "failed" || e.status === "retrying"
          )
          for (const event of failedEvents) {
            alertsData.push({ event, endpoint })
          }
        } catch {
          // Skip if can't load events
        }
      }

      // Sort by date (most recent first)
      alertsData.sort(
        (a, b) =>
          new Date(b.event.received_at).getTime() - new Date(a.event.received_at).getTime()
      )

      setAlerts(alertsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load alerts")
    } finally {
      setLoading(false)
    }
  }

  async function handleRetry(endpointId: string, eventId: string) {
    setRetrying((prev) => ({ ...prev, [eventId]: true }))
    try {
      await api.retryEvent(endpointId, eventId)
      setTimeout(loadAlerts, 1500)
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to retry event")
    } finally {
      setRetrying((prev) => ({ ...prev, [eventId]: false }))
    }
  }

  const handleExpand = useCallback(
    (eventId: string) => {
      setExpandedEvent((prev) => (prev === eventId ? null : eventId))
    },
    []
  )

  const filteredAlerts = filter === "all" ? alerts : alerts.filter((a) => a.event.status === filter)

  // Count calculations
  const failedCount = alerts.filter((a) => a.event.status === "failed").length
  const retryingCount = alerts.filter((a) => a.event.status === "retrying").length

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold">Alerts</h1>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 animate-pulse">
              <div className="h-5 bg-slate-800 rounded w-1/4 mb-3" />
              <div className="h-4 bg-slate-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold">Alerts</h1>
        </div>
        <div className="bg-error/10 border border-error/20 rounded-xl p-6 text-center">
          <XCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Failed to load alerts</h2>
          <p className="text-slate-400 mb-6">{error}</p>
          <Button onClick={loadAlerts}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold">Alerts</h1>
        <Button variant="outline" onClick={loadAlerts} className="min-h-[44px]">
          <RefreshCw className="w-4 h-4 mr-2" />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      {/* Summary Cards - Filter Tabs */}
      <div className="grid grid-cols-3 gap-3">
        <FilterTab
          label="All Alerts"
          count={alerts.length}
          active={filter === "all"}
          onClick={() => setFilter("all")}
        />
        <FilterTab
          label="Failed"
          count={failedCount}
          active={filter === "failed"}
          onClick={() => setFilter("failed")}
          variant="error"
        />
        <FilterTab
          label="Retrying"
          count={retryingCount}
          active={filter === "retrying"}
          onClick={() => setFilter("retrying")}
          variant="warning"
        />
      </div>

      {/* Empty State */}
      {filteredAlerts.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl">
          <NoAlerts />
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map(({ event, endpoint }) => (
            <AlertCard
              key={`${endpoint.id}-${event.id}`}
              alert={{ event, endpoint }}
              onRetry={() => handleRetry(endpoint.id, event.id)}
              isRetrying={retrying[event.id] || false}
              onExpand={() => handleExpand(event.id)}
              isExpanded={expandedEvent === event.id}
            />
          ))}
        </div>
      )}
    </div>
  )
}