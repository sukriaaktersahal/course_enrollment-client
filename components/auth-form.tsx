"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi, dashboardFor } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const registering = mode === "register";
  const router = useRouter();
  const params = useSearchParams();
  const { signIn } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (registering && name.trim().length < 2) return setError("নাম কমপক্ষে ২ অক্ষরের হতে হবে।");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("সঠিক ইমেইল ঠিকানা লিখুন।");
    if (registering && password.length < 8) return setError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
    if (!registering && !password) return setError("আপনার পাসওয়ার্ড লিখুন।");
    if (registering && password !== confirm) return setError("দুটি পাসওয়ার্ড মিলছে না।");

    setLoading(true);
    try {
      const result = registering
        ? await authApi.register(name.trim(), email.trim(), password)
        : await authApi.login(email.trim(), password);
      if (!result.user) throw new Error("সার্ভার user তথ্য দেয়নি।");
      signIn(result.user);
      const destination = params.get("next");
      const safeDestination = destination?.startsWith("/") && !destination.startsWith("//") ? destination : dashboardFor(result.user.role);
      router.replace(safeDestination);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "mt-2 w-full rounded-xl border border-[#dfe4e1] bg-white px-4 py-3.5 text-sm text-[#17231f] outline-none transition placeholder:text-[#98a29d] focus:border-[#176b55] focus:ring-4 focus:ring-[#176b55]/10";

  return <div className="auth-card w-full max-w-[470px] rounded-[28px] border border-white/80 bg-white p-7 shadow-[0_24px_80px_rgba(22,43,35,.10)] sm:p-10">
    <div className="mb-8">
      <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e7f3ed] text-[#176b55]" aria-hidden="true"><span className="text-xl font-bold">e.</span></div>
      <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-[#43836e]">{registering ? "Your next chapter" : "Welcome back"}</p>
      <h1 className="text-3xl font-semibold tracking-[-.04em] text-[#14231d]">{registering ? "Create your account" : "Continue learning"}</h1>
      <p className="mt-2 text-sm leading-6 text-[#738079]">{registering ? "একটি অ্যাকাউন্ট খুলে আপনার শেখার যাত্রা শুরু করুন।" : "আপনার শেখার জায়গায় ফিরে আসুন।"}</p>
    </div>
    {error && <div role="alert" className="mb-5 rounded-xl border border-[#f1c9c1] bg-[#fff4f1] px-4 py-3 text-sm text-[#a54230]">{error}</div>}
    <form onSubmit={submit} className="space-y-4" noValidate>
      {registering && <label className="block text-sm font-semibold text-[#2d3b35]">Full name<input autoComplete="name" className={inputClass} placeholder="যেমন, Arif Rahman" value={name} onChange={(e)=>setName(e.target.value)} required/></label>}
      <label className="block text-sm font-semibold text-[#2d3b35]">Email address<input autoComplete="email" inputMode="email" type="email" className={inputClass} placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} required/></label>
      <label className="block text-sm font-semibold text-[#2d3b35]">Password<div className="relative"><input autoComplete={registering ? "new-password" : "current-password"} type={showPassword ? "text" : "password"} className={`${inputClass} pr-20`} placeholder={registering ? "কমপক্ষে ৮ অক্ষর" : "আপনার পাসওয়ার্ড"} value={password} onChange={(e)=>setPassword(e.target.value)} required/><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-[#527265] hover:bg-[#f0f6f2] focus-visible:outline-2 focus-visible:outline-[#176b55]" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}>{showPassword ? "Hide" : "Show"}</button></div></label>
      {registering && <label className="block text-sm font-semibold text-[#2d3b35]">Confirm password<input autoComplete="new-password" type={showPassword ? "text" : "password"} className={inputClass} placeholder="পাসওয়ার্ড আবার লিখুন" value={confirm} onChange={(e)=>setConfirm(e.target.value)} required/></label>}
      <button disabled={loading} className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b55] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(23,107,85,.22)] transition hover:bg-[#11543f] hover:shadow-[0_12px_26px_rgba(23,107,85,.27)] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b55]">{loading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"/>{registering ? "অ্যাকাউন্ট তৈরি হচ্ছে…" : "সাইন ইন হচ্ছে…"}</> : <>{registering ? "Create account" : "Sign in"}<span aria-hidden="true">↗</span></>}</button>
    </form>
    <p className="mt-7 text-center text-sm text-[#738079]">{registering ? "আগে থেকেই অ্যাকাউন্ট আছে?" : "নতুন এখানে?"} <Link className="font-semibold text-[#176b55] underline-offset-4 hover:underline" href={registering ? "/login" : "/register"}>{registering ? "সাইন ইন করুন" : "অ্যাকাউন্ট খুলুন"}</Link></p>
  </div>;
}

export function AuthShell({ mode }: { mode: Mode }) {
  return <main className="auth-shell relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f6f2] px-4 py-10 sm:px-8">
    <div aria-hidden="true" className="pointer-events-none absolute -left-36 top-[-10rem] h-[34rem] w-[34rem] rounded-full bg-[#d7ebe0]/65 blur-3xl"/>
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-52 right-[-6rem] h-[34rem] w-[34rem] rounded-full bg-[#e5e8ce]/70 blur-3xl"/>
    <div className="relative z-10 flex w-full max-w-6xl items-center justify-center gap-16 xl:justify-between">
      <div className="hidden max-w-[440px] xl:block"><Link href="/" className="mb-16 inline-flex items-center gap-3 text-sm font-bold tracking-tight text-[#203a2f]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176b55] text-lg text-white">e.</span> EDUENROLL</Link><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d7e3d9] bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#4b7662]"><span className="h-2 w-2 rounded-full bg-[#53a77d]"/>A little progress every day</div><h2 className="text-5xl font-semibold leading-[1.08] tracking-[-.055em] text-[#183329]">Learn with<br/>purpose. Grow<br/><span className="text-[#59836d]">with confidence.</span></h2><p className="mt-6 max-w-sm text-base leading-7 text-[#65776c]">আপনার পরবর্তী দক্ষতা তৈরি করুন, নিজের ছন্দে এবং আত্মবিশ্বাসের সঙ্গে।</p><div className="mt-12 flex items-center gap-3 text-sm text-[#65776c]"><div className="flex -space-x-2"><span className="avatar-dot bg-[#c58d70]">A</span><span className="avatar-dot bg-[#6f9a85]">S</span><span className="avatar-dot bg-[#b39c63]">R</span></div><span><strong className="text-[#294738]">শেখার পথে</strong><br/>একটি নতুন অধ্যায় শুরু করুন</span></div></div>
      <AuthForm mode={mode}/>
    </div>
  </main>;
}
