"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dashboardFor, UserRole } from "@/lib/api";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/components/auth-provider";

const config: Record<UserRole, { label: string; eyebrow: string; title: string; intro: string; nav: string[]; stats: [string,string,string][]; icon: string }> = {
  student: { label: "Student", eyebrow: "YOUR LEARNING SPACE", title: "Make today count.", intro: "একটি ছোট পদক্ষেপও আপনাকে আপনার লক্ষ্যের আরও কাছে নিয়ে যায়। আজ কী শিখবেন?", nav: ["Overview", "My learning", "Explore courses", "Achievements"], stats: [["Enrolled courses", "০", "আপনার শেখা এখানে একসঙ্গে"], ["Learning streak", "০ দিন", "আজ একটি লেসন দিয়ে শুরু করুন"], ["Hours learned", "০ ঘণ্টা", "আপনার অগ্রগতি জমা হচ্ছে"]], icon: "✳" },
  instructor: { label: "Instructor", eyebrow: "TEACHING STUDIO", title: "Your classroom, at a glance.", intro: "শিক্ষার্থীদের শেখার অভিজ্ঞতা তৈরি করুন। আপনার পরবর্তী ক্লাসের জন্য প্রস্তুত?", nav: ["Overview", "My courses", "Learners", "Course insights"], stats: [["Published courses", "০", "আপনার কনটেন্ট হাব"], ["Learners", "০", "আপনার কমিউনিটি বাড়ছে"], ["Course rating", "—", "প্রথম রিভিউয়ের অপেক্ষায়"]], icon: "◈" },
  admin: { label: "Administrator", eyebrow: "PLATFORM CONTROL", title: "A clearer view of EduEnroll.", intro: "প্ল্যাটফর্মের কার্যক্রম এক জায়গা থেকে দেখুন এবং কমিউনিটিকে এগিয়ে নিন।", nav: ["Overview", "People", "Courses", "Platform health"], stats: [["Active learners", "০", "কমিউনিটির সারাংশ"], ["Course catalog", "০", "প্রকাশিত কোর্স"], ["Instructors", "০", "শিক্ষক কমিউনিটি"]], icon: "⌘" },
};

function DashboardContent({ role }: { role: UserRole }) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");
  const data = config[role];
  async function logout() {
    try { await signOut(); }
    catch (cause) { setLogoutError(cause instanceof Error ? cause.message : "লগআউট করা যায়নি।"); return; }
    router.replace("/login");
  }

  return <div className="min-h-screen bg-[#f5f7f4] text-[#182820]">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[244px] border-r border-[#e8ece8] bg-white px-5 py-7 lg:block">
      <Link href={dashboardFor(role)} className="flex items-center gap-3 px-2"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176b55] font-bold text-white">e.</span><span className="text-sm font-extrabold tracking-[.12em]">EDUENROLL</span></Link>
      <div className="mb-3 mt-12 px-3 text-[10px] font-bold tracking-[.18em] text-[#a0aaa4]">WORKSPACE</div>
      <nav aria-label="Dashboard navigation" className="space-y-1">{data.nav.map((item,index)=><button key={item} onClick={()=>index===0?router.push(dashboardFor(role)):role==="instructor"&&item==="My courses"?router.push("/dashboard/instructor/courses"):role==="student"&&item==="My learning"?router.push("/dashboard/student/courses"):role==="student"&&item==="Explore courses"?router.push("/courses"):setLogoutError(`${item} section শিগগিরই আসছে।`)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${index===0?"bg-[#eaf3ed] text-[#176b55]":"text-[#748078] hover:bg-[#f5f7f4] hover:text-[#26372d]"}`}><span className="w-5 text-center text-base">{["◫","▤","⌕","◇"][index]}</span>{item}{index===0&&<span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#3c8b68]"/>}</button>)}</nav>
      <div className="absolute bottom-5 left-5 right-5"><div className="rounded-2xl bg-[#f5f7f4] p-4"><div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-[#55806a]">✦</div><p className="text-xs font-semibold">Keep your momentum</p><p className="mt-1 text-[11px] leading-5 text-[#849088]">নিয়মিত অনুশীলনেই দক্ষতা তৈরি হয়।</p></div></div>
    </aside>
    <div className="lg:pl-[244px]">
      <header className="flex h-[76px] items-center justify-between border-b border-[#e8ece8] bg-white/80 px-5 sm:px-9"><Link href={dashboardFor(role)} className="flex items-center gap-2 text-sm font-extrabold tracking-[.12em] lg:hidden"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#176b55] text-white">e.</span> EDUENROLL</Link><div className="hidden text-xs text-[#8a958e] sm:block">Workspace <span className="mx-2">/</span><span className="font-semibold text-[#34483b]">{data.label}</span></div><div className="flex items-center gap-3"><div className="hidden text-right sm:block"><div className="text-xs font-semibold text-[#324238]">{user?.name}</div><div className="mt-0.5 text-[10px] capitalize text-[#8b968e]">{user?.role}</div></div><div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e0ece3] text-xs font-bold text-[#376b50]">{user?.name?.slice(0,1).toUpperCase()}</div><button onClick={logout} className="rounded-lg border border-[#e5eae5] px-3 py-2 text-xs font-semibold text-[#69766d] transition hover:border-[#cdd9cf] hover:text-[#1b644c] focus-visible:outline-2 focus-visible:outline-[#176b55]">Log out</button></div></header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-9 sm:py-11">
        {logoutError&&<div role="status" className="mb-5 rounded-xl border border-[#ead9bd] bg-[#fff9ed] px-4 py-3 text-sm text-[#84622d]">{logoutError}</div>}
        <div className="mb-7 text-[10px] font-bold tracking-[.2em] text-[#689079]">{data.eyebrow}</div>
        <section className="relative overflow-hidden rounded-[28px] bg-[#1d4937] px-7 py-9 text-white sm:px-10 sm:py-11"><div className="relative z-10 max-w-xl"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[#c9e3d2]"><span className="h-1.5 w-1.5 rounded-full bg-[#9cdaaf]"/>{data.label.toUpperCase()} SPACE</div><h1 className="text-3xl font-semibold tracking-[-.045em] sm:text-[40px]">{data.title}</h1><p className="mt-3 max-w-lg text-sm leading-6 text-[#c1d5c8]">{data.intro}</p><button onClick={()=>role==="student"?router.push("/dashboard/student/courses"):setLogoutError("নতুন learning activity শিগগিরই এখানে পাওয়া যাবে।")} className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[#e8f2e9] px-4 py-3 text-xs font-bold text-[#24583e] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{role==="student"?"Explore learning":"Open workspace"}<span>↗</span></button></div><div aria-hidden="true" className="absolute -right-16 -top-40 h-[440px] w-[440px] rounded-full border border-white/10"/><div aria-hidden="true" className="absolute -right-3 -top-28 h-[320px] w-[320px] rounded-full border border-white/10"/><div aria-hidden="true" className="absolute right-12 top-8 flex h-28 w-28 items-center justify-center rounded-[30px] bg-white/[.07] text-5xl text-[#b3d8bc]">{data.icon}</div><div className="absolute bottom-[-76px] right-[95px] h-52 w-52 rounded-full bg-[#6d9d78]/15 blur-2xl"/></section>
        <div className="mb-4 mt-9 flex items-end justify-between"><div><h2 className="text-lg font-semibold tracking-tight">Your overview</h2><p className="mt-1 text-xs text-[#88938c]">এক নজরে আপনার workspace</p></div><span className="text-[11px] text-[#929b95]">সর্বশেষ অবস্থা</span></div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{data.stats.map(([label,value,note],index)=><article key={label} className="rounded-2xl border border-[#e8ece8] bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(29,61,42,.06)]"><div className="flex items-center justify-between"><p className="text-xs font-medium text-[#7e8a81]">{label}</p><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f0f5f0] text-xs text-[#5a896a]">{["↗","◷","✳"][index]}</span></div><p className="mt-4 text-[28px] font-semibold tracking-[-.05em] text-[#1b3024]">{value}</p><p className="mt-1 text-[11px] text-[#9aa39d]">{note}</p></article>)}</div>
        <section className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-[#dce5dc] bg-white/65 p-5 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold text-[#35473a]">এখান থেকেই শুরু করুন</p><p className="mt-1 text-xs text-[#8b968e]">আপনার workspace-এর পরবর্তী ধাপগুলো শিগগিরই এখানে দেখা যাবে।</p></div><button onClick={()=>setLogoutError("এই workspace-এ নতুন activity শিগগিরই আসছে।")} className="shrink-0 rounded-lg border border-[#dfe7df] px-3.5 py-2.5 text-xs font-semibold text-[#4d7059] hover:bg-[#f5f8f4]">View activity <span aria-hidden="true">↗</span></button></section>
      </main>
    </div>
  </div>;
}

export function RoleDashboard({ role }: { role: UserRole }) {
  return <AuthGuard role={role}><DashboardContent role={role}/></AuthGuard>;
}
