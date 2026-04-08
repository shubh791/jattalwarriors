"use client";

import { SignIn, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";

export default function SignInPage() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();

  // ✅ Prevent access after login (client-side safety)
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/home"); // 🔥 replace, not push
    }
  }, [isSignedIn, isLoaded, router]);

  // ⛔ Avoid flicker while checking auth
  if (!isLoaded) return null;

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background:
          "radial-gradient(ellipse at 50% 30%, rgba(245,158,11,0.1) 0%, transparent 60%), #060c1a",
      }}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link
            href="/"
            className="inline-block font-teko text-3xl font-bold gradient-text"
          >
            ⚡ JATTAL WARRIORS
          </Link>
          <p className="text-slate-400 text-sm mt-1">
            Welcome back, warrior
          </p>
        </div>

        {/* 🔥 Important change */}
        <SignIn afterSignInUrl="/home" />
      </div>
    </div>
  );
}