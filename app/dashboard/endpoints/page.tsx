"use client"
import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import {
  PlusCircle,
  Copy,
  Trash2,
  ExternalLink,
  XCircle,
  CheckCircle,
  Clock,
  RefreshCw,
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Activity,
} from "lucide-react"
import { api, Endpoint, Event } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  SortableHeader,
  Pagination,
} from "@/components/ui/data-table"
import { EndpointCardSkeleton } from "@/components/ui/skeleton"
import { NoEndpoints } from "@/components/ui/empty-state"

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

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

interface SortConfig {
  column: string
  direction: "asc" | "desc"
}

export default function EndpointsPage() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all")
  const [showFilters, setShowFilters] = useState(false)

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Sort state
  const [sortConfig, setSortConfig] = useState<SortConfig>({ column: "created_at", direction: "desc" })

  // Expanded state
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null)
  const [endpointEvents, setEndpointEvents] = useState<Record<string, Event[]>>({})
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null)

  // Copy/Delete state
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    loadEndpoints()
  }, [])

  async function loadEndpoints() {
    try {
      const data = await api.getEndpoints()
      setEndpoints(data.endpoints)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load endpoints")
    } finally {
      setLoading(false)
    }
  }

  async function toggleExpandEndpoint(id: string) {
    if (expandedEndpoint === id) {
      setExpandedEndpoint(null)
      return
    }
    setExpandedEndpoint(id)
    if (!endpointEvents[id]) {
      try {
        const data = await api.getEvents(id)
        setEndpointEvents((prev) => ({ ...prev, [id]: data.events }))
      } catch {
        setEndpointEvents((prev) => ({ ...prev, [id]: [] }))
      }
    }
  }

  async function copyToClipboard(text: string, id: string) {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  async function handleDelete(id: string) {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id)
      setTimeout(() => setDeleteConfirm(null), 3000)
      return
    }
    try {
      await api.deleteEndpoint(id)
      setEndpoints((prev) => prev.filter((ep) => ep.id !== id))
      setDeleteConfirm(null)
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete endpoint")
    }
  }

  const handleSort = useCallback((column: string) => {
    setSortConfig((prev) => ({
      column,
      direction: prev.column === column && prev.direction === "asc" ? "desc" : "asc",
    }))
  }, [])

  // Filter and sort endpoints
  const filteredEndpoints = endpoints
    .filter((ep) => {
      const matchesSearch =
        searchQuery === "" ||
        ep.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ep.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ep.target_url.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "active" && ep.is_active) ||
        (filterStatus === "inactive" && !ep.is_active)
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      const { column, direction } = sortConfig
      const multiplier = direction === "asc" ? 1 : -1

      switch (column) {
        case "name":
          return multiplier * a.name.localeCompare(b.name)
        case "url":
          return multiplier * a.url.localeCompare(b.url)
        case "created_at":
          return multiplier * (new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        case "event_count":
          return multiplier * (a.event_count - b.event_count)
        default:
          return 0
      }
    })

  // Paginate
  const totalPages = Math.ceil(filteredEndpoints.length / pageSize)
  const paginatedEndpoints = filteredEndpoints.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  // Reset to page 1 when search/filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, filterStatus])

  // Activity icon component
  const ActivityIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  )

  // Mobile card view
  function MobileEndpointCard({ endpoint }: { endpoint: Endpoint }) {
    const isExpanded = expandedEndpoint === endpoint.id
    const events = endpointEvents[endpoint.id] || []

    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
        {/* Card Header */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold truncate">{endpoint.name}</h3>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${
                    endpoint.is_active ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-700 text-slate-400"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${endpoint.is_active ? "bg-emerald-500" : "bg-slate-500"}`} />
                  {endpoint.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="text-sm text-slate-400 truncate">{endpoint.target_url}</p>
            </div>
          </div>

          {/* Webhook URL */}
          <div className="p-3 bg-slate-800/50 rounded-lg mb-3">
            <div className="text-xs text-slate-400 mb-1">Webhook URL</div>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs text-primary truncate">{endpoint.url}</code>
              <button
                onClick={() => copyToClipboard(endpoint.url, `${endpoint.id}-url`)}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                {copiedId === `${endpoint.id}-url` ? (
                  <CheckCircle className="w-4 h-4 text-success" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>
          </div>

          {/* Meta info */}
          <div className="flex items-center gap-4 text-xs text-slate-400 mb-3">
            <div className="flex items-center gap-1">
              <ActivityIcon className="w-3.5 h-3.5" />
              {endpoint.event_count} events
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatTime(endpoint.created_at)}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleExpandEndpoint(endpoint.id)}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors text-sm min-h-[44px]"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Hide events
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  View events
                </>
              )}
            </button>
            <button
              onClick={() => handleDelete(endpoint.id)}
              className={`flex items-center justify-center px-3 py-2.5 rounded-lg transition-colors text-sm min-w-[44px] min-h-[44px] ${
                deleteConfirm === endpoint.id
                  ? "bg-error text-white"
                  : "bg-slate-800 hover:bg-error/20 text-slate-400 hover:text-error"
              }`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Expanded Events */}
        {isExpanded && (
          <div className="border-t border-slate-800">
            <div className="p-4 bg-slate-900/30">
              <div className="text-sm font-medium text-slate-300 mb-3">Recent Events</div>
              {events.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-sm">
                  No events yet. Send a test webhook to see it here.
                </div>
              ) : (
                <div className="space-y-2">
                  {events.slice(0, 5).map((event) => (
                    <div key={event.id} className="bg-slate-800/30 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setExpandedEvent(expandedEvent === event.id ? null : event.id)}
                        className="w-full flex items-center justify-between p-3 text-left"
                      >
                        <div className="flex items-center gap-2">
                          <StatusBadge status={event.status} />
                          <span className="text-sm text-slate-300 font-mono">
                            {event.response_status || "—"}
                          </span>
                          {event.latency_ms !== null && (
                            <span className="text-xs text-slate-400">{event.latency_ms}ms</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">{formatDate(event.received_at)}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform ${
                              expandedEvent === event.id ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </button>
                      {expandedEvent === event.id && (
                        <div className="px-3 pb-3 text-xs text-slate-400">
                          <div>Event ID: {event.id}</div>
                          {event.retry_count > 0 && <div>Retry count: {event.retry_count}</div>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold">Endpoints</h1>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <EndpointCardSkeleton key={i} />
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
          <h1 className="text-2xl md:text-3xl font-bold">Endpoints</h1>
        </div>
        <div className="bg-error/10 border border-error/20 rounded-xl p-6 text-center">
          <XCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Failed to load endpoints</h2>
          <p className="text-slate-400 mb-6">{error}</p>
          <Button onClick={loadEndpoints}>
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
        <h1 className="text-2xl md:text-3xl font-bold">Endpoints</h1>
        <Link
          href="/dashboard/create"
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/80 font-medium rounded-lg transition-colors active:scale-95 min-h-[48px]"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Create Endpoint</span>
        </Link>
      </div>

      {/* Empty State */}
      {endpoints.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl">
          <NoEndpoints />
        </div>
      ) : (
        <>
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search endpoints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 min-h-[48px]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-700 rounded"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
                className="px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary min-h-[48px]"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {paginatedEndpoints.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                No endpoints match your search.
              </div>
            ) : (
              paginatedEndpoints.map((endpoint) => (
                <MobileEndpointCard key={endpoint.id} endpoint={endpoint} />
              ))
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-slate-800">
                  <SortableHeader column="name" currentSort={sortConfig} onSort={handleSort}>
                    Name
                  </SortableHeader>
                  <SortableHeader column="url" currentSort={sortConfig} onSort={handleSort}>
                    Webhook URL
                  </SortableHeader>
                  <TableHead>Status</TableHead>
                  <SortableHeader column="event_count" currentSort={sortConfig} onSort={handleSort}>
                    Events
                  </SortableHeader>
                  <SortableHeader column="created_at" currentSort={sortConfig} onSort={handleSort}>
                    Created
                  </SortableHeader>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedEndpoints.map((endpoint) => (
                  <TableRow
                    key={endpoint.id}
                    className="cursor-pointer"
                    onClick={() => window.location.href = `/dashboard/endpoints/${endpoint.id}`}
                  >
                    <TableCell>
                      <div className="font-medium">{endpoint.name}</div>
                      <div className="text-xs text-slate-400 truncate max-w-[200px]">{endpoint.target_url}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code className="text-xs text-primary truncate max-w-[180px]">{endpoint.url}</code>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            copyToClipboard(endpoint.url, endpoint.id)
                          }}
                          className="p-1.5 hover:bg-slate-700 rounded transition-colors shrink-0"
                        >
                          {copiedId === endpoint.id ? (
                            <CheckCircle className="w-3.5 h-3.5 text-success" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                      </div>
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell>{endpoint.event_count}</TableCell>
                    <TableCell>{formatTime(endpoint.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleExpandEndpoint(endpoint.id)
                          }}
                          className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                          title="View events"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              expandedEndpoint === endpoint.id ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDelete(endpoint.id)
                          }}
                          className={`p-2 rounded-lg transition-colors ${
                            deleteConfirm === endpoint.id
                              ? "bg-error text-white"
                              : "hover:bg-error/20 text-slate-400 hover:text-error"
                          }`}
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              pageSize={pageSize}
              onPageSizeChange={(size) => {
                setPageSize(size)
                setCurrentPage(1)
              }}
              totalItems={filteredEndpoints.length}
            />
          </div>

          {/* Mobile Pagination */}
          {totalPages > 1 && (
            <div className="md:hidden flex items-center justify-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="min-w-[48px] min-h-[48px]"
              >
                <ChevronDown className="w-4 h-4 rotate-90" />
              </Button>
              <span className="px-4 text-sm text-slate-400">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="min-w-[48px] min-h-[48px]"
              >
                <ChevronDown className="w-4 h-4 -rotate-90" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}