"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin", label: "Products" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/subscribers", label: "Subscribers" },
];

export function AdminTabs() {
  const path = usePathname();
  if (path === "/admin/login") return null;
  return (
    <nav className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 pt-4" aria-label="Shop manager">
      {tabs.map((t) => {
        const active = t.href === "/admin" ? path === "/admin" || path.startsWith("/admin/products") : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}
            className={`rounded-full px-5 py-2 text-base ${active ? "bg-ink text-ivory" : "border border-ink/15 hover:border-ink"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
