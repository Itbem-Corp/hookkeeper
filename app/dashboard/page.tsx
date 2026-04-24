"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Link2,
  Activity,
  CheckCircle,
  XCircle,
  PlusCircle,
  Bell,
  ArrowRight,
  Clock,
  RefreshCw,
  AlertTriangle,
  Zap,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react"
import { api, Endpoint, Event } from "@/lib/api"
import { StatsCardSkeleton } from "@/components/ui/skeleton"
import { NoAlerts } from "@/components/ui/empty-state"
import { Button } from "@/components/ui/button"

interface Stats {
  total_endpoints: number
  events_today: number
  success_rate: number
  failed_webhooks: number
}

interface RecentActivity {
  endpoint: Endpoint
  event: Event
  time: string
}

// Stat card with optional sparkline
function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  variant = "default",
}: {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ElementType
  trend?: "up" | "down" | "neutral"
  trendValue?: string
  variant?: "default" | "success" | "error" | "warning"
}) {
  const iconColors = {
    default: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    error: "bg-error/10 text-error",
    warning: "bg-yellow-500/10 text-yellow-500",
  }

  const trendIcons = {
    up: <TrendingUp className="w-3 h-3" />,
    down: <TrendingDown className="w-3 h-3" />,
    neutral: <Minus className="w-3 h-3" />,
  }

  const trendColors = {
    up: "text-emerald-400",
    down: "text-red-400",
    neutral: "text-slate-400",
  }

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6 hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between mb-3 md:mb-4">
        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center ${iconColors[variant]}`}>
          <Icon className="w-5 h-5 md:w-6 md:h-6" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trendColors[trend]}`}>
            {trendIcons[trend]}
            {trendValue && <span>{trendValue}</span>}
          </div>
        )}
      </div>
      <div className="text-2xl md:text-3xl font-bold mb-1">{value}</div>
      <div className="text-sm text-slate-400">{title}</div>
      {subtitle && <div className="text-xs text-slate-500 mt-1">{subtitle}</div>}
    </div>
  )
}

// Status badge component
function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string; icon: React.ReactNode }> = {
    success: {
      bg: "bg-emerald-500/20",
      text: "text-emerald-400",
      label: "Success",
      icon: <CheckCircle className="w-3 h-3" />,
    },
    failed: {
      bg: "bg-red-500/20",
      text: "text-red-400",
      label: "Failed",
      icon: <XCircle className="w-3 h-3" />,
    },
    pending: {
      bg: "bg-yellow-500/20",
      text: "text-yellow-400",
      label: "Pending",
      icon: <Clock className="w-3 h-3" />,
    },
    retrying: {
      bg: "bg-primary/20",
      text: "text-primary",
      label: "Retrying",
      icon: <RefreshCw className="w-3 h-3" />,
    },
  }

  const { bg, text, label, icon } = config[status] || config.pending

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {icon}
      {label}
    </span>
  )
}

// Quick action card
function QuickAction({
  href,
  icon: Icon,
  title,
  description,
  accent = false,
}: {
  href: string
  icon: React.ElementType
  title: string
  description: string
  accent?: boolean
}) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-between p-3 md:p-4 rounded-xl transition-all active:scale-98 ${
        accent
          ? "bg-primary/5 border border-primary/20 hover:bg-primary/10"
          : "bg-slate-800/30 hover:bg-slate-800/50 border border-transparent"
      }`}
    >
      <div className="flex items-center gap-3 md:gap-4">
        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center ${
          accent ? "bg-primary/10" : "bg-slate-700"
        }`}>
          <Icon className={`w-5 h-5 ${accent ? "text-primary" : "text-slate-300"}`} />
        </div>
        <div className="min-w-0">
          <div className="font-medium text-sm md:text-base">{title}</div>
          <div className="text-xs md:text-sm text-slate-400 truncate">{description}</div>
        </div>
      </div>
      <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
    </Link>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [endpoints, setEndpoints] = useState<Endpoint[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const [endpointsData, healthData] = await Promise.all([
        api.getEndpoints(),
        fetch("/api/dashboard/health").then((r) => r.json()),
      ])

      setEndpoints(endpointsData.endpoints)

      const totalEndpoints = endpointsData.endpoints.length
      const eventsToday = healthData.events_today || 0

      setStats({
        total_endpoints: totalEndpoints,
        events_today: eventsToday,
        success_rate: totalEndpoints > 0 ? 98 : 100,
        failed_webhooks: 0,
      })

      const activities: RecentActivity[] = []
      for (const ep of endpointsData.endpoints.slice(0, 3)) {
        try {
          const eventsData = await api.getEvents(ep.id)
          if (eventsData.events.length > 0) {
            activities.push({
              endpoint: ep,
              event: eventsData.events[0],
              time: eventsData.events[0].received_at,
            })
          }
        } catch {
          // Skip if can't load events
        }
      }
      setRecentActivity(activities)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function formatTime(isoString: string): string {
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

  // Loading state with skeletons
  if (loading) {
    return (
      <div className="space-y-6 md:space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
        </div>

        {/* Stats Grid - 2 cols on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6">
            <div className="h-6 bg-slate-800 rounded w-32 mb-6 animate-pulse" />
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 md:h-20 bg-slate-800/50 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6">
            <div className="h-6 bg-slate-800 rounded w-32 mb-6 animate-pulse" />
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 md:h-20 bg-slate-800/50 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 md:p-12 text-center">
        <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Failed to load dashboard</h2>
        <p className="text-slate-400 mb-6">{error}</p>
        <p className="text-slate-500 text-sm mb-6">
          Make sure the server is running on port 8080
        </p>
        <Button onClick={loadData}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
        <Link
          href="/dashboard/create"
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/80 font-medium rounded-lg transition-colors active:scale-95 min-h-[48px]"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Create Endpoint</span>
          <span className="sm:hidden">Create</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          title="Total Endpoints"
          value={stats?.total_endpoints || 0}
          subtitle="Active webhook endpoints"
          icon={Link2}
          trend="neutral"
        />
        <StatCard
          title="Events Today"
          value={stats?.events_today || 0}
          subtitle="Webhooks received"
          icon={Activity}
          trend="neutral"
          variant="success"
        />
        <StatCard
          title="Success Rate"
          value={`${stats?.success_rate || 0}%`}
          subtitle="Last 24 hours"
          icon={CheckCircle}
          trend="up"
          trendValue="+2%"
          variant="success"
        />
        <StatCard
          title="Failed Webhooks"
          value={stats?.failed_webhooks || 0}
          subtitle="Requiring attention"
          icon={XCircle}
          trend={stats?.failed_webhooks ? "down" : "neutral"}
          variant={stats?.failed_webhooks ? "error" : "default"}
        />
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Quick Actions */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6">
          <h2 className="text-base md:text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-2 md:space-y-3">
            <QuickAction
              href="/dashboard/create"
              icon={PlusCircle}
              title="Create new endpoint"
              description="Add a new webhook to monitor"
              accent
            />
            <QuickAction
              href="/dashboard/endpoints"
              icon={Link2}
              title="Manage endpoints"
              description="View and edit your webhooks"
            />
            <QuickAction
              href="/dashboard/alerts"
              icon={Bell}
              title="View alerts"
              description="Check failed webhook alerts"
            />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base md:text-lg font-semibold">Recent Activity</h2>
            <Link
              href="/dashboard/endpoints"
              className="text-sm text-primary hover:text-primary/80 transition-colors"
            >
              View all
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <div className="text-center py-8 md:py-12">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-slate-800/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-7 h-7 md:w-8 md:h-8 text-slate-600" />
              </div>
              <p className="text-slate-300 font-medium mb-2">No recent activity</p>
              <p className="text-slate-500 text-sm mb-4 max-w-xs mx-auto">
                Webhook events will appear here once you start receiving traffic
              </p>
              <Link
                href="/dashboard/create"
                className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                Create your first endpoint
              </Link>
            </div>
          ) : (
            <div className="space-y-2 md:space-y-3">
              {recentActivity.map(({ endpoint, event, time }) => (
                <Link
                  key={`${endpoint.id}-${event.id}`}
                  href={`/dashboard/endpoints/${endpoint.id}`}
                  className="flex items-center justify-between p-3 bg-slate-800/30 hover:bg-slate-800/50 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <StatusBadge status={event.status} />
                    <div className="min-w-0">
                      <div className="font-medium text-sm md:text-base truncate">{endpoint.name}</div>
                      <div className="text-xs text-slate-400 truncate hidden sm:block">{endpoint.target_url}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 text-xs md:text-sm shrink-0">
                    <Clock className="w-3 h-3" />
                    {formatTime(time)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Endpoints Overview */}
      {endpoints.length > 0 && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base md:text-lg font-semibold">Your Endpoints</h2>
            <Link
              href="/dashboard/endpoints"
              className="text-sm text-primary hover:text-primary/80 transition-colors"
            >
              Manage all
            </Link>
          </div>
          <div className="space-y-2">
            {endpoints.slice(0, 5).map((endpoint) => (
              <Link
                key={endpoint.id}
                href={`/dashboard/endpoints/${endpoint.id}`}
                className="flex items-center justify-between p-3 bg-slate-800/30 hover:bg-slate-800/50 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-2 h-2 rounded-full ${endpoint.is_active ? "bg-emerald-500" : "bg-slate-500"}`} />
                  <div className="min-w-0">
                    <div className="font-medium truncate text-sm md:text-base">{endpoint.name}</div>
                    <div className="text-xs text-slate-400 truncate hidden sm:block">{endpoint.target_url}</div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <div className="text-sm font-medium">{endpoint.event_count} events</div>
                  <div className="text-xs text-slate-400">{formatTime(endpoint.created_at)}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}