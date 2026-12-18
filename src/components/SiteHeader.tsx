import Link from "next/link";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-ivory/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="font-display text-2xl tracking-wide">
          {site.name}
        </Link>
        <nav className="flex items-center gap-6 text-xs uppercase tracking-[0.2em]">
          <Link href="/shop" className="hover:text-gold">
            Shop
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-10 text-xs text-stone sm:flex-row sm:justify-between sm:px-8">
        <p>
          © {site.name}. {site.tagline}.
        </p>
        <p>All prices in Kenyan Shillings (KSh).</p>
      </div>
    </footer>
  );
}
