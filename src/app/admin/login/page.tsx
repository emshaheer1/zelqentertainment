import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { requireAdmin } from "@/lib/auth/admin";
import { getPendingMfa } from "@/lib/auth/session";
import { BRAND_NAME } from "@/lib/brand";

async function AdminLoginGate() {
  const admin = await requireAdmin();
  if (admin) {
    redirect("/admin");
  }
  const pendingMfa = await getPendingMfa();

  return (
    <main className="flex min-h-full items-center justify-center bg-black px-4 py-16">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#0b0b0b] p-8">
        <BrandLogo className="h-12 self-start" />
        <p className="subhead mt-8">Admin access</p>
        <h1 className="mt-3 text-4xl font-semibold text-white">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-white">
          Use your {BRAND_NAME} administrator account to open the dashboard.
        </p>
        <AdminLoginForm
          initialStep={
            pendingMfa?.purpose === "enroll"
              ? "enroll"
              : pendingMfa?.purpose === "verify"
                ? "verify"
                : "password"
          }
        />
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <p className="bg-black px-4 py-16 text-center text-sm text-white">
          Loading sign in…
        </p>
      }
    >
      <AdminLoginGate />
    </Suspense>
  );
}
