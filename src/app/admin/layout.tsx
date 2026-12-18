import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shop manager",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <header className="border-b border-ink/10 bg-ivory">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/admin" className="font-display text-xl">
            {site.name} <span className="text-sm text-stone">· Shop manager</span>
          </Link>
          <Link href="/" target="_blank" className="text-sm underline underline-offset-4">
            View shop
          </Link>
        </div>
      </header>
      <Suspense fallback={<div className="h-14" />}>
        <AdminTabs />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
