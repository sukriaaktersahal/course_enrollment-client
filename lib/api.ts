export type UserRole = "student" | "instructor" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  authProvider: string;
  createdAt: string;
  updatedAt: string;
};

type ApiEnvelope<T> = { success: boolean; message?: string; user?: T };

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<ApiEnvelope<T>> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...init.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না। API চালু আছে কি না দেখুন।", 0);
  }

  let payload: ApiEnvelope<T>;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError("সার্ভার থেকে সঠিক উত্তর পাওয়া যায়নি।", response.status);
  }

  if (!response.ok || !payload.success) {
    throw new ApiError(payload.message || "অনুরোধটি সম্পন্ন করা যায়নি।", response.status);
  }
  return payload;
}

export const authApi = {
  me: () => apiRequest<User>("/api/auth/me"),
  login: (email: string, password: string) =>
    apiRequest<User>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (name: string, email: string, password: string) =>
    apiRequest<User>("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),
  logout: () => apiRequest<never>("/api/auth/logout", { method: "POST" }),
};

export function dashboardFor(role: UserRole) {
  return `/dashboard/${role}`;
}
