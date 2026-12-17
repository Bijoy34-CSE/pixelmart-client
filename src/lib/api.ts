import { authClient } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: { page: number; limit: number; total: number; totalPages: number };
};

// the jwt lives 15 minutes, so we reuse it instead of asking better auth before every request
let cachedToken: { value: string; expiresAt: number } | null = null;

const decodeExpiry = (token: string) => {
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  return (JSON.parse(atob(payload)).exp as number) * 1000;
};

async function getToken() {
  if (cachedToken && cachedToken.expiresAt - Date.now() > 30_000) {
    return cachedToken.value;
  }

  const { data } = await authClient.token();
  if (!data?.token) return null;

  cachedToken = { value: data.token, expiresAt: decodeExpiry(data.token) };
  return data.token;
}

export const clearTokenCache = () => {
  cachedToken = null;
};

type ApiOptions = Omit<RequestInit, "body"> & {
  auth?: boolean;
  body?: unknown;
};

export async function apiFetch<T>(
  path: string,
  { auth = false, body, headers, ...init }: ApiOptions = {}
): Promise<ApiResponse<T>> {
  const finalHeaders = new Headers(headers);
  const isFormData = body instanceof FormData;

  if (body !== undefined && !isFormData) {
    finalHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = await getToken();
    if (!token) throw new ApiError(401, "Please log in to continue");
    finalHeaders.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: finalHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(res.status, json?.message ?? "Something went wrong");
  }

  return json as ApiResponse<T>;
}