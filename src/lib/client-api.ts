const BASE_URL = "/api";

async function request(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("laloona_token")
      : null;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Only set Content-Type for non-FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export const api = {
  get: (path: string) => request(path),
  post: (path: string, body?: unknown) =>
    request(path, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  put: (path: string, body?: unknown) =>
    request(path, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  patch: (path: string, body?: unknown) =>
    request(path, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  delete: (path: string) => request(path, { method: "DELETE" }),
};

export function getError(result: { data: Record<string, unknown> }) {
  return (result.data?.message as string) || "Something went wrong. Please try again.";
}
