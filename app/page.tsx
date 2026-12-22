"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { dashboardFor } from "@/lib/api";

export default function Home() {
  const { user, status } = useAuth();
  const router = useRouter();
  useEffect(() => { if (status === "authenticated" && user) router.replace(dashboardFor(user.role)); }, [status, user, router]);
  if (status === "loading" || status === "authenticated") return <main className="min-h-screen animate-pulse bg-[#f5f7f4] p-8"><div className="mx-auto mt-24 h-64 max-w-5xl rounded-[2rem] bg-[#e5ebe5]"/></main>;
  return <main className="flex min-h-screen items-center justify-center bg-[#f4f6f2] px-5 py-12"><section className="max-w-3xl rounded-[32px] bg-[#1d4937] px-8 py-14 text-white shadow-xl sm:px-14 sm:py-16"><div className="mb-8 inline-flex items-center gap-3 text-xs font-bold tracking-[.16em]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-lg">e.</span> EDUENROLL</div><p className="text-xs font-bold tracking-[.2em] text-[#b6d6c0]">LEARN WITH PURPOSE</p><h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-[-.05em] sm:text-6xl">Small steps.<br/>Remarkable growth.</h1><p className="mt-5 max-w-lg text-sm leading-7 text-[#c1d5c8]">দক্ষতা তৈরি করুন আপনার নিজের গতিতে—একটি ভালো অভ্যাস, একটি শেখা, প্রতিদিন।</p><div className="mt-9 flex flex-wrap gap-3"><Link href="/register" className="rounded-xl bg-[#e8f2e9] px-5 py-3.5 text-sm font-bold text-[#24583e] transition hover:bg-white">Start learning ↗</Link><Link href="/login" className="rounded-xl border border-white/25 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">Sign in</Link></div></section></main>;
}
