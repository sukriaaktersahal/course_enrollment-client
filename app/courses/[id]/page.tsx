import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { getCourse, coursePrice, instructorName, type Course } from "@/lib/courses";

const money = (amount: number) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(amount);

export default function CourseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-screen animate-pulse bg-[#f7f8f5] p-8"><div className="mx-auto mt-12 h-72 max-w-7xl rounded-[2rem] bg-[#e5ebe5]" /></main>}>
      <CourseDetails params={params} />
    </Suspense>
  );
}

async function CourseDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let course: Course;
  try { ({ course } = await getCourse(id)); } catch (cause) {
    if (cause instanceof ApiError && cause.status === 404) notFound();
    return <main className="flex min-h-screen items-center justify-center bg-[#f7f8f5] px-5 text-center"><section className="max-w-lg rounded-[24px] border border-[#e7ece7] bg-white p-8"><p className="text-[10px] font-bold tracking-[.18em] text-[#6b9075]">COURSE DETAILS</p><h1 className="mt-3 text-2xl font-semibold tracking-tight">কোর্সটি এখন দেখানো যাচ্ছে না</h1><p className="mt-3 text-sm leading-6 text-[#7c887f]">{cause instanceof Error ? cause.message : "সার্ভার থেকে কোর্সের তথ্য পাওয়া যায়নি।"}</p><Link href="/courses" className="mt-6 inline-block rounded-xl bg-[#1d4937] px-5 py-3 text-sm font-bold text-white">কোর্স তালিকায় ফিরুন</Link></section></main>;
  }
  const discounted = course.discountPrice != null && course.discountPrice < course.price;
  return <main className="min-h-screen bg-[#f7f8f5] text-[#1b3024]"><div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 lg:px-10"><div className="mb-8 flex items-center gap-2 text-xs text-[#839087]"><Link href="/courses" className="hover:text-[#176b55]">Courses</Link><span>/</span><span className="max-w-[60vw] truncate text-[#435b49]">{course.title}</span></div>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12"><div><div className="relative aspect-[1.9] overflow-hidden rounded-[26px] bg-[#e5eee6]">{course.thumbnail ? <Image src={course.thumbnail} alt={`${course.title} course cover`} fill priority sizes="(max-width: 1024px) 100vw, 70vw" className="object-cover" unoptimized/> : <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_80%_20%,#d5e8d8,transparent_38%),linear-gradient(135deg,#edf3ed,#dce9df)]"><span className="text-7xl font-semibold tracking-[-.1em] text-[#7ba287]">e.</span></div>}</div>
      <div className="mt-7 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#e9f2ea] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-[#4d7d5b]">{course.category}</span><span className="rounded-full border border-[#e0e7e0] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#77857a]">{course.level}</span><span className="text-xs text-[#89948c]">{course.duration} hours · {course.language}</span></div>
      <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-[-.055em] sm:text-5xl">{course.title}</h1><p className="mt-4 max-w-3xl text-base leading-7 text-[#738077]">{course.shortDescription}</p><div className="mt-6 flex items-center gap-3 border-b border-[#e6ebe5] pb-7"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e6f0e7] text-sm font-bold text-[#4b805c]">{instructorName(course).slice(0,1).toUpperCase()}</span><div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#98a299]">INSTRUCTOR</p><p className="mt-1 text-sm font-semibold text-[#38503e]">{instructorName(course)}</p></div></div>
      <section className="mt-8"><h2 className="text-xl font-semibold tracking-tight">About this course</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#6f7d73]">{course.description}</p></section>
      {course.learningOutcomes?.length>0&&<section className="mt-8 rounded-[22px] border border-[#e7ece7] bg-white p-6 sm:p-7"><h2 className="text-xl font-semibold tracking-tight">What you’ll learn</h2><ul className="mt-5 grid gap-3 sm:grid-cols-2">{course.learningOutcomes.map((item,index)=><li key={`${item}-${index}`} className="flex gap-3 text-sm leading-6 text-[#617067]"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eaf3eb] text-[10px] font-bold text-[#518260]">✓</span>{item}</li>)}</ul></section>}
      {course.requirements?.length>0&&<section className="mt-8"><h2 className="text-xl font-semibold tracking-tight">Requirements</h2><ul className="mt-4 space-y-3">{course.requirements.map((item,index)=><li key={`${item}-${index}`} className="flex gap-3 text-sm leading-6 text-[#6f7d73]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#74a17c]"/>{item}</li>)}</ul></section>}
    </div><aside className="h-fit rounded-[24px] border border-[#e6ebe5] bg-white p-6 shadow-[0_12px_40px_rgba(30,58,39,.05)] lg:sticky lg:top-7"><p className="text-xs font-bold uppercase tracking-[.14em] text-[#6d8c73]">COURSE ACCESS</p><div className="mt-5">{discounted&&<p className="text-sm text-[#9aa49c] line-through">{money(course.price)}</p>}<p className="mt-1 text-4xl font-semibold tracking-[-.06em] text-[#204c36]">{money(coursePrice(course))}</p>{discounted&&<span className="mt-2 inline-block rounded-lg bg-[#fff7e9] px-2.5 py-1 text-[10px] font-bold text-[#a16d2c]">Save {Math.round((1-coursePrice(course)/course.price)*100)}%</span>}</div><div className="my-5 space-y-3 border-y border-[#edf0ed] py-5 text-xs text-[#738077]"><p className="flex justify-between"><span>Level</span><span className="font-semibold text-[#435b49]">{course.level}</span></p><p className="flex justify-between"><span>Duration</span><span className="font-semibold text-[#435b49]">{course.duration} hours</span></p><p className="flex justify-between"><span>Language</span><span className="font-semibold text-[#435b49]">{course.language}</span></p></div><Link href="/register" className="block rounded-xl bg-[#1d4937] px-5 py-3.5 text-center text-sm font-bold text-white transition hover:bg-[#285e45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4937]">Start learning <span aria-hidden="true">↗</span></Link><p className="mt-3 text-center text-[10px] leading-5 text-[#98a199]">Create your account to continue</p></aside></div></div></main>;
}
