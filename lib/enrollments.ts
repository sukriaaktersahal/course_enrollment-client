import { ApiError } from "@/lib/api";

export type Enrollment = {
  _id: string;
  course: {
    _id: string;
    title: string;
    shortDescription?: string;
    thumbnail?: string;
    price?: number;
  };
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
};

type Envelope<T> = { success?: boolean; message?: string } & T;

async function request<T>(path: string, init?: RequestInit, allowCheckoutRedirect = false): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      ...(allowCheckoutRedirect ? { redirect: "manual" as const } : {}),
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError("সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।", 0);
  }

  if (allowCheckoutRedirect && response.status >= 300 && response.status < 400) {
    const location = response.headers.get("location");
    if (location) return { success: true, paymentUrl: location } as T;
    throw new ApiError("Checkout redirect URL পাওয়া যায়নি।", response.status);
  }

  const payload = await response.json().catch(() => ({})) as Envelope<T>;
  if (!response.ok || !payload.success) {
    throw new ApiError(payload.message || "অনুরোধটি সম্পন্ন করা যায়নি।", response.status);
  }
  return payload;
}

export function createEnrollment(courseId: string) {
  return request<{ enrollment?: Enrollment; paymentUrl?: string }>("/api/enrollments", {
    method: "POST",
    // The backend derives student, course owner, and price from the authenticated
    // session and course record. Never send those values from the browser.
    body: JSON.stringify({ courseId }),
  }, true);
}

export function myEnrollments() {
  return request<{ enrollments: Enrollment[] }>("/api/enrollments/my");
}

export function initiatePayment(enrollmentId: string) {
  return request<{ paymentUrl?: string }>("/api/payments/initiate", {
    method: "POST",
    body: JSON.stringify({ enrollmentId }),
  }, true);
}
export function trustedCheckoutUrl(value: string) {
  try {
    const url = new URL(value);
    const allowedHosts = ["sandbox.sslcommerz.com", "sandbox.sslcommerz.com.bd"];
    return url.protocol === "https:" && allowedHosts.includes(url.hostname)
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}
