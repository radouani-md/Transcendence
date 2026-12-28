const BASE = `${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/product/keys`;

export type ApiKey = {
  id: number;
  name: string;
  createdAt: string;
  revokedAt: string | null;
};

async function request<T>(token: string, path = "", init: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error([data?.message].flat().filter(Boolean).join(", ") || "Request failed");
  }
  return data as T;
}

export const getApiKeys = (token: string) => request<ApiKey[]>(token);

// The full key is returned only by this call
export const createApiKey = (token: string, name: string) =>
  request<ApiKey & { key: string }>(token, "", { method: "POST", body: JSON.stringify({ name }) });

export const revokeApiKey = (token: string, id: number) =>
  request<{ message: string }>(token, `/${id}`, { method: "DELETE" });