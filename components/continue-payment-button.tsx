"use client";

import { useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { initiatePayment, trustedCheckoutUrl } from "@/lib/enrollments";

export function ContinuePaymentButton({ enrollmentId }: { enrollmentId: string }) {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const lock = useRef(false);

  async function continuePayment() {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setNotice("");
    try {
      const result = await initiatePayment(enrollmentId);
      const checkout = result.paymentUrl ? trustedCheckoutUrl(result.paymentUrl) : null;
      if (!checkout) throw new Error("The server did not return an approved SSLCommerz Sandbox checkout URL.");
      setNotice("Opening checkout...");
      window.location.assign(checkout);
    } catch (cause) {
      const message = cause instanceof ApiError && cause.status === 409
        ? "A payment session is already active for this enrollment. Refresh My Learning in a moment."
        : cause instanceof Error ? cause.message : "Payment could not be started. Please try again.";
      setNotice(message);
      setPending(false);
      lock.current = false;
    }
  }

  return <div className="px-5 pb-5">
    <button type="button" onClick={continuePayment} disabled={pending} className="w-full rounded-xl bg-[#1d4937] px-4 py-3 text-xs font-bold text-white hover:bg-[#285e45] disabled:cursor-wait disabled:opacity-60">
      {pending ? "Opening checkout..." : "Continue Payment"}
    </button>
    {notice && <p role="status" className="mt-2 text-center text-xs leading-5 text-[#a3473f]">{notice}</p>}
  </div>;
}