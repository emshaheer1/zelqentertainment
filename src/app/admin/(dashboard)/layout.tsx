import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { AdminNav } from "@/components/admin/AdminNav";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { requireAdmin } from "@/lib/auth/admin";
import { BRAND_NAME } from "@/lib/brand";

async function AdminDashboardGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="admin-shell min-h-full bg-black text-white lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="border-b border-white/10 bg-[#080808] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0">
        <div className="px-3 py-4">
          <Link href="/" aria-label={BRAND_NAME} className="inline-block">
            <BrandLogo className="h-8" />
          </Link>
          <p className="subhead mt-3">Control room</p>
          <p className="mt-1 truncate text-[11px] text-zinc-500">
            Signed in as {admin.email}
          </p>
        </div>
        <AdminNav />
        <div className="flex items-center justify-between gap-2 px-3 py-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--brand-lime)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View website
          </Link>
          <AdminLogoutButton />
        </div>
      </aside>
      <div className="min-w-0 bg-black">
        <Suspense
          fallback={
            <p className="px-4 py-10 text-center text-xs text-white">
              Loading dashboard…
            </p>
          }
        >
          {children}
        </Suspense>
      </div>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <p className="px-4 py-10 text-center text-xs text-white">
          Checking admin session…
        </p>
      }
    >
      <AdminDashboardGate>{children}</AdminDashboardGate>
    </Suspense>
  );
}
