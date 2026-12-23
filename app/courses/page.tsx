import { Suspense } from "react";
import { CourseMarketplace } from "@/components/course-marketplace";

export default function CoursesPage() {
  return <Suspense fallback={<main className="min-h-screen animate-pulse bg-[#f7f8f5] p-8"><div className="mx-auto mt-12 h-72 max-w-7xl rounded-[2rem] bg-[#e5ebe5]"/></main>}><CourseMarketplace/></Suspense>;
}
