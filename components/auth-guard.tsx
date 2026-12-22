"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { dashboardFor, UserRole } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";

export function AuthGuard({ children, role }: { children: React.ReactNode; role?: UserRole }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "loading") return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (role && user.role !== role) router.replace(dashboardFor(user.role));
  }, [status, user, role, router, pathname]);

  if (status === "loading" || !user || (role && user.role !== role)) {
    return <main className="min-h-screen bg-[#f6f7f4] p-6 md:p-10"><div className="mx-auto max-w-6xl animate-pulse space-y-6"><div className="h-8 w-36 rounded-lg bg-slate-200"/><div className="h-56 rounded-[2rem] bg-slate-200"/><div className="grid gap-4 md:grid-cols-3">{[1,2,3].map((item)=><div key={item} className="h-32 rounded-2xl bg-slate-200"/>)}</div></div></main>;
  }
  return <>{children}</>;
}
