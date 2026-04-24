import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Link2, Inbox, Bell, Search, FileQuestion, PlusCircle } from "lucide-react"

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick?: () => void
    href?: string
  }
  className?: string
}

// Pre-built empty states for common scenarios
function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4 text-center", className)}>
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-6">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      {description && (
        <p className="text-slate-400 text-sm max-w-sm mb-6">{description}</p>
      )}
      {action && (
        action.href ? (
          <Button asChild>
            <a href={action.href}>{action.label}</a>
          </Button>
        ) : (
          <Button onClick={action.onClick}>{action.label}</Button>
        )
      )}
    </div>
  )
}

// No endpoints empty state
function NoEndpoints({ onCreate }: { onCreate?: () => void }) {
  return (
    <EmptyState
      icon={<Link2 className="w-8 h-8 text-slate-400" />}
      title="No endpoints yet"
      description="Create your first endpoint to start monitoring webhooks. You'll get a unique URL to configure in your webhook providers."
      action={{
        label: "Create your first endpoint",
        onClick: onCreate,
        href: onCreate ? undefined : "/dashboard/create",
      }}
    />
  )
}

// No events empty state
function NoEvents() {
  return (
    <EmptyState
      icon={<Inbox className="w-8 h-8 text-slate-400" />}
      title="No events yet"
      description="Send a test webhook to your endpoint URL to see it here. Events will appear as they come in."
    />
  )
}

// No alerts empty state
function NoAlerts() {
  return (
    <EmptyState
      icon={<Bell className="w-8 h-8 text-success" />}
      title="No alerts"
      description="All your webhooks are running smoothly. No alerts to show."
    />
  )
}

// No results empty state (search/filter)
function NoResults({ query }: { query?: string }) {
  return (
    <EmptyState
      icon={<Search className="w-8 h-8 text-slate-400" />}
      title="No results found"
      description={query ? `No matches for "${query}". Try adjusting your search or filters.` : "No matches found. Try adjusting your filters."}
    />
  )
}

// Generic empty state
function GenericEmpty({ title = "Nothing here yet", description }: { title?: string; description?: string }) {
  return (
    <EmptyState
      icon={<FileQuestion className="w-8 h-8 text-slate-400" />}
      title={title}
      description={description}
    />
  )
}

// Dashboard empty state (no data yet)
function DashboardEmpty({ onCreate }: { onCreate?: () => void }) {
  return (
    <EmptyState
      icon={<Inbox className="w-8 h-8 text-slate-400" />}
      title="No recent activity"
      description="Webhook events will appear here once you start receiving traffic"
      action={{
        label: "Create your first endpoint",
        onClick: onCreate,
        href: onCreate ? undefined : "/dashboard/create",
      }}
    />
  )
}

export {
  EmptyState,
  NoEndpoints,
  NoEvents,
  NoAlerts,
  NoResults,
  GenericEmpty,
  DashboardEmpty,
}