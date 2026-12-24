import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Enrollment } from "@/lib/enrollments";
import { ContinuePaymentButton } from "@/components/continue-payment-button";

const BACKEND_ORIGIN = "https://eduenroll-server-evez.onrender.com";

export default function StudentCoursesPage() {
  return <Suspense fallback={<main className="min-h-screen animate-pulse bg-[#f5f7f4] p-8"><div className="mx-auto h-12 max-w-6xl rounded-xl bg-white"/><div className="mx-auto mt-8 h-64 max-w-6xl rounded-[24px] bg-white"/></main>}><MyLearning/></Suspense>;
}

async function MyLearning() {
  const cookieHeader = (await cookies()).getAll().map(({ name, value }) => `${name}=${value}`).join("; ");
  const headers = cookieHeader ? { Cookie: cookieHeader } : undefined;
  let userResponse: Response;
  try {
    userResponse = await fetch(`${BACKEND_ORIGIN}/api/auth/me`, { headers, cache: "no-store" });
  } catch {
    return <LearningError message="সার্ভারের সঙ্গে সংযোগ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।"/>;
  }
  if (userResponse.status === 401) redirect("/login?next=%2Fdashboard%2Fstudent%2Fcourses");
  if (!userResponse.ok) return <LearningError message="অ্যাকাউন্ট যাচাই করা যায়নি। আবার চেষ্টা করুন।"/>;
  const userPayload = await userResponse.json().catch(() => null) as { user?: { role?: string } } | null;
  if (userPayload?.user?.role !== "student") redirect(userPayload?.user?.role ? `/dashboard/${userPayload.user.role}` : "/login");

  let response: Response;
  try {
    response = await fetch(`${BACKEND_ORIGIN}/api/enrollments/my`, { headers, cache: "no-store" });
  } catch {
    return <LearningError message="আপনার কোর্স লোড করা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"/>;
  }
  if (response.status === 401) redirect("/login?next=%2Fdashboard%2Fstudent%2Fcourses");
  const payload = await response.json().catch(() => null) as { success?: boolean; message?: string; enrollments?: Enrollment[] } | null;
  if (!response.ok || !payload?.success || !Array.isArray(payload.enrollments)) {
    return <LearningError message={payload?.message || "আপনার কোর্স লোড করা যায়নি। আবার চেষ্টা করুন।"}/>;
  }

  return <main className="min-h-screen bg-[#f5f7f4] text-[#1b3024]"><header className="border-b border-[#e7ece7] bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8"><Link href="/dashboard/student" className="flex items-center gap-2 text-xs font-extrabold tracking-[.12em]"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#176b55] text-white">e.</span> EDUENROLL</Link><Link href="/dashboard/student" className="text-xs font-semibold text-[#718076] hover:text-[#176b55]">Student workspace</Link></div></header><div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12"><p className="text-[10px] font-bold tracking-[.2em] text-[#6b9075]">YOUR LEARNING SPACE</p><div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-semibold tracking-[-.05em] sm:text-4xl">My Learning</h1><p className="mt-2 text-sm text-[#818d83]">Your enrolled courses and current access status.</p></div><Link href="/courses" className="rounded-xl bg-[#1d4937] px-4 py-3 text-sm font-bold text-white hover:bg-[#285e45]">Explore courses ↗</Link></div>
    {payload.enrollments.length === 0 ? <section className="mt-8 rounded-[24px] border border-dashed border-[#dce5dc] bg-white px-6 py-16 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff5ef] text-xl text-[#6e9477]">▤</div><h2 className="mt-4 text-lg font-semibold">Your learning journey starts here</h2><p className="mt-2 text-sm text-[#849087]">You have not enrolled in a course yet.</p><Link href="/courses" className="mt-5 inline-block rounded-xl border border-[#dce6dc] px-4 py-2.5 text-sm font-semibold text-[#4e8060]">Browse the course catalog</Link></section> : <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{payload.enrollments.map((enrollment) => { const course = enrollment.course; if (!course?._id) return null; const paymentStatus = enrollment.paymentStatus || "Not required"; return <article key={enrollment._id} className="overflow-hidden rounded-[22px] border border-[#e7ece7] bg-white shadow-[0_4px_18px_rgba(30,58,39,.03)]"><Link href={`/courses/${course._id}`} className="group block"><div className="relative aspect-[1.7] overflow-hidden bg-[#eaf1eb]">{course.thumbnail ? <Image src={course.thumbnail} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition group-hover:scale-[1.03]"/> : <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#edf3ed,#dce9df)]"><span className="text-5xl font-semibold text-[#7ba287]">e.</span></div>}</div><div className="p-5"><h2 className="line-clamp-2 text-lg font-semibold text-[#1b3024]">{course.title}</h2><p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[#849087]">{course.shortDescription}</p><div className="mt-4 flex flex-wrap gap-2 text-[10px] font-semibold"><span className="rounded-full bg-[#edf4ee] px-3 py-1.5 text-[#4d7d5b]">Enrollment: {enrollment.status || "active"}</span><span className="rounded-full bg-[#f3f4f1] px-3 py-1.5 text-[#69766d]">Payment: {paymentStatus}</span></div><span className="mt-5 inline-block text-xs font-bold text-[#55866a]">View course ↗</span></div></Link>{enrollment.status === "pending" && enrollment.paymentStatus === "unpaid" && <ContinuePaymentButton enrollmentId={enrollment._id}/>}</article>; })}</div>}</div></main>;
}

function LearningError({ message }: { message: string }) {
  return <main className="min-h-screen bg-[#f5f7f4] px-5 py-16 text-center"><section className="mx-auto max-w-lg rounded-[24px] border border-[#e7ece7] bg-white p-8"><p className="text-[10px] font-bold tracking-[.18em] text-[#6b9075]">MY LEARNING</p><h1 className="mt-3 text-2xl font-semibold">Courses unavailable</h1><p className="mt-3 text-sm leading-6 text-[#7c887f]">{message}</p><Link href="/dashboard/student" className="mt-6 inline-block rounded-xl bg-[#1d4937] px-5 py-3 text-sm font-bold text-white">Back to dashboard</Link></section></main>;
}
