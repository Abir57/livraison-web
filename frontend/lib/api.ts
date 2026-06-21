const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function request(path: string, options?: RequestInit) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "API request failed");
  }
  return res.json();
}

export const api = {
  stats: () => request("/dashboard"),
  services: () => request("/services"),
  createServiceRequest: (payload: any) =>
    request("/service-requests", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  invoices: () => request("/invoices"),
  communications: () => request("/communications"),
  postCommunication: (payload: any) =>
    request("/communications", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  contact: () => request("/contact"),
  postContact: (payload: any) =>
    request("/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  jobs: () => request("/jobs"),

  adminOverview: () => request("/admin/overview"),
  adminServices: () => request("/admin/services"),
  adminCreateService: (payload: any) =>
    request("/admin/services", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  adminUpdateService: (id: number, payload: any) =>
    request(`/admin/services/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  adminDeleteService: (id: number) =>
    request(`/admin/services/${id}`, {
      method: "DELETE",
    }),

  adminRequests: () => request("/admin/service-requests"),
  adminUpdateRequest: (id: number, payload: any) =>
    request(`/admin/service-requests/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  adminDeleteRequest: (id: number) =>
    request(`/admin/service-requests/${id}`, {
      method: "DELETE",
    }),

  adminInvoices: () => request("/admin/invoices"),
  adminUpdateInvoice: (id: number, payload: any) =>
    request(`/admin/invoices/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  adminJobs: () => request("/admin/jobs"),
  adminUpdateJob: (id: number, payload: any) =>
    request(`/admin/jobs/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  adminDeleteJob: (id: number) =>
    request(`/admin/jobs/${id}`, {
      method: "DELETE",
    }),

  adminContacts: () => request("/admin/contacts"),
  adminUpdateContact: (id: number, payload: any) =>
    request(`/admin/contacts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  adminDeleteContact: (id: number) =>
    request(`/admin/contacts/${id}`, {
      method: "DELETE",
    }),

  adminCommunications: () => request("/admin/communications"),
  adminUpdateCommunication: (id: number, payload: any) =>
    request(`/admin/communications/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  adminCancelCommunication: (id: number) =>
    request(`/admin/communications/${id}/cancel`, {
      method: "POST",
    }),
  adminDeleteCommunication: (id: number) =>
    request(`/admin/communications/${id}`, {
      method: "DELETE",
    }),
};

export { API };
