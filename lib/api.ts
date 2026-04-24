// API client that uses Next.js API routes (which proxy to backend at :8080)
// For dashboard pages

export interface Endpoint {
  id: string;
  url: string;
  target_url: string;
  name: string;
  created_at: string;
  is_active: boolean;
  event_count: number;
}

export interface Event {
  id: string;
  endpoint_id: string;
  received_at: string;
  request_headers: Record<string, string>;
  request_body: string;
  response_status: number | null;
  response_body: string | null;
  latency_ms: number | null;
  status: "pending" | "success" | "failed" | "retrying";
  retry_count: number;
}

export interface Stats {
  total_endpoints: number;
  events_today: number;
  success_rate: number;
  failed_webhooks: number;
}

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`/api/dashboard${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Endpoints
  async getEndpoints(): Promise<{ endpoints: Endpoint[] }> {
    return fetchAPI("/endpoints");
  },

  async getEndpoint(id: string): Promise<{ endpoint: Endpoint }> {
    return fetchAPI(`/endpoints/${id}`);
  },

  async createEndpoint(data: {
    target_url: string;
    name?: string;
  }): Promise<{ id: string; url: string; target_url: string }> {
    return fetchAPI("/endpoints", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async deleteEndpoint(id: string): Promise<void> {
    await fetchAPI(`/endpoints/${id}`, { method: "DELETE" });
  },

  // Events
  async getEvents(endpointId: string): Promise<{ events: Event[] }> {
    return fetchAPI(`/endpoints/${endpointId}/events`);
  },

  async getEvent(eventId: string): Promise<{ event: Event }> {
    // Direct fetch to backend for event details
    const res = await fetch(`/api/dashboard/events/${eventId}`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return res.json();
  },

  async retryEvent(
    endpointId: string,
    eventId: string
  ): Promise<{ status: string }> {
    return fetchAPI(`/endpoints/${endpointId}/retry`, {
      method: "POST",
      body: JSON.stringify({ eventId }),
    });
  },
};