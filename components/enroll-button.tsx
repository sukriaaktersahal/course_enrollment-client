"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { createEnrollment, initiatePayment, myEnrollments, trustedCheckoutUrl } from "@/lib/enrollments";
import { useAuth } from "@/components/auth-provider";

export function EnrollButton({ courseId, paid }: { courseId: string; paid: boolean }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [kind, setKind] = useState<"success" | "error">("success");

  async function enroll() {
    if (pending) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/courses/${courseId}`)}`);
      return;
    }
    if (user.role !== "student") {
      setKind("error");
      setNotice("শুধু শিক্ষার্থী অ্যাকাউন্ট থেকে কোর্সে ভর্তি হওয়া যাবে।");
      return;
    }

    setPending(true);
    setNotice("");
    try {
      let result;
      try {
        result = await createEnrollment(courseId);
      } catch (cause) {
        if (!(cause instanceof ApiError) || cause.status !== 409) throw cause;
        const { enrollments } = await myEnrollments();
        const existing = enrollments.find((item) => item.course?._id === courseId);
        if (!existing || existing.status !== "pending" || existing.paymentStatus !== "unpaid") {
          throw new Error("এই কোর্সে আপনার enrollment আছে, তবে payment retry-এর জন্য এটি eligible নয়। My Learning দেখুন।");
        }
        result = await initiatePayment(existing._id);
      }
      if (result.paymentUrl) {
        const checkout = trustedCheckoutUrl(result.paymentUrl);
        if (!checkout) throw new Error("সার্ভার একটি গ্রহণযোগ্য checkout URL দেয়নি।");
        window.location.assign(checkout);
        return;
      }
      if (paid) {
        setKind("error");
        setNotice("Checkout শুরু করা যায়নি। My Learning-এ payment status দেখে আবার চেষ্টা করুন।");
        return;
      }
      setKind("success");
      setNotice("ভর্তি সম্পন্ন হয়েছে। My Learning-এ আপনার কোর্সটি দেখুন।");
      router.refresh();
    } catch (cause) {
      setKind("error");
      if (cause instanceof ApiError && cause.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/courses/${courseId}`)}`);
      } else {
        setNotice(cause instanceof Error ? cause.message : "ভর্তি সম্পন্ন করা যায়নি।");
      }
    } finally {
      setPending(false);
    }
  }

  if (status === "loading") {
    return <button disabled className="block w-full rounded-xl bg-[#1d4937] px-5 py-3.5 text-center text-sm font-bold text-white opacity-60">Checking account…</button>;
  }

  return <div>
    <button onClick={enroll} disabled={pending} className="block w-full rounded-xl bg-[#1d4937] px-5 py-3.5 text-center text-sm font-bold text-white transition hover:bg-[#285e45] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4937]">
      {pending ? "Processing…" : user?.role === "student" ? "Enroll now" : "Start learning"} <span aria-hidden="true">↗</span>
    </button>
    {!user && <p className="mt-3 text-center text-[10px] leading-5 text-[#98a199]">Sign in with a student account to enroll.</p>}
    {notice && <p role={kind === "error" ? "alert" : "status"} className={`mt-3 text-center text-xs leading-5 ${kind === "error" ? "text-[#a3473f]" : "text-[#3c7955]"}`}>{notice}</p>}
    {kind === "success" && notice && <Link href="/dashboard/student/courses" className="mt-2 block text-center text-xs font-semibold text-[#397151]">Go to My Learning</Link>}
  </div>;
}
