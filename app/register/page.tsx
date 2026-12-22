import { Suspense } from "react";
import { AuthShell } from "@/components/auth-form";
export default function RegisterPage() { return <Suspense fallback={<main className="min-h-screen animate-pulse bg-[#f4f6f2]"/>}><AuthShell mode="register"/></Suspense>; }
