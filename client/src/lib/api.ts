const API_BASE = "/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request(path: string, options: RequestInit = {}): Promise<any> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
    register: (email: string, name: string, password: string) =>
      request("/auth/register", { method: "POST", body: JSON.stringify({ email, name, password }) }),
    me: () => request("/auth/me"),
  },
  bookmarks: {
    list: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return request(`/bookmarks${qs}`);
    },
    create: (data: any) => request("/bookmarks", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: any) => request(`/bookmarks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request(`/bookmarks/${id}`, { method: "DELETE" }),
    preview: (url: string) => request("/bookmarks/preview", { method: "POST", body: JSON.stringify({ url }) }),
    bulk: (data: any) => request("/bookmarks/bulk", { method: "POST", body: JSON.stringify(data) }),
    import: (bookmarks: any[]) => request("/bookmarks/import", { method: "POST", body: JSON.stringify({ bookmarks }) }),
    export: () => request("/bookmarks/export"),
  },
  collections: {
    list: () => request("/collections"),
    create: (data: any) => request("/collections", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: any) => request(`/collections/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request(`/collections/${id}`, { method: "DELETE" }),
    public: (token: string) => request(`/collections/public/${token}`),
  },
  tags: {
    list: () => request("/tags"),
    create: (data: any) => request("/tags", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: any) => request(`/tags/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request(`/tags/${id}`, { method: "DELETE" }),
  },
};
