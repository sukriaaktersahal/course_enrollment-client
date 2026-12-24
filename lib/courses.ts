import { ApiError } from "@/lib/api";

const BACKEND_ORIGIN = "https://eduenroll-server-evez.onrender.com";

export type Course = {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  thumbnail?: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: number;
  discountPrice?: number;
  duration: number;
  language: string;
  requirements: string[];
  learningOutcomes: string[];
  status: "draft" | "published" | "archived";
  enrollmentCount?: number;
  instructor: { _id?: string; name: string } | string;
  createdAt?: string;
};

export type CourseInput = Omit<Course, "_id" | "instructor" | "createdAt" | "enrollmentCount">;
export type CourseQuery = { search?: string; category?: string; level?: string; minPrice?: string; maxPrice?: string; sort?: string; page?: string };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    // Server Components need an absolute trusted origin. Browser calls stay same-origin
    // so the HTTP-only cookie continues to pass through the app's API proxy.
    const url = typeof window === "undefined" ? `${BACKEND_ORIGIN}${path}` : path;
    response = await fetch(url, {
      ...init,
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError("সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না। API চালু আছে কি না দেখুন।", 0);
  }
  const payload = await response.json().catch(() => ({})) as { success?: boolean; message?: string } & T;
  if (!response.ok || !payload.success) throw new ApiError(payload.message || "অনুরোধটি সম্পন্ন করা যায়নি।", response.status);
  return payload;
}

export async function listCourses(query: CourseQuery = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value) params.set(key, value);
  params.set("limit", "9");
  return request<{ courses: Course[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(`/api/courses?${params}`);
}

export async function getCourse(id: string) {
  return request<{ course: Course }>(`/api/courses/${encodeURIComponent(id)}`);
}

export async function myCourses() {
  return request<{ courses: Course[] }>("/api/courses/my-courses");
}

export async function createCourse(course: CourseInput) {
  return request<{ course: Course }>("/api/courses", { method: "POST", body: JSON.stringify(course) });
}

export async function updateCourse(id: string, course: CourseInput) {
  return request<{ course: Course }>(`/api/courses/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(course) });
}

export async function deleteCourse(id: string) {
  return request<{ message: string }>(`/api/courses/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function coursePrice(course: Course) {
  return course.discountPrice != null && course.discountPrice < course.price ? course.discountPrice : course.price;
}

export function instructorName(course: Course) {
  return typeof course.instructor === "string" ? "EduEnroll instructor" : course.instructor?.name || "EduEnroll instructor";
}
