import Link from "next/link";
import { Suspense } from "react";
import { getCurrentAnnouncements } from "@/lib/home-data";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { site } from "@/lib/site";
import { BagLink } from "./BagLink";
import { ContactLink, whatsappUrl } from "./Contact";

const nav = [
  { href: "/shop?dept=women", label: "Women" },
  { href: "/shop?dept=men", label: "Men" },
  { href: "/shop", label: "Shop all" },
  { href: "/#visit", label: "Visit us" },
];

// Shown when the owner hasn't written any announcements (or none are current).
const DEFAULT_ANNOUNCEMENTS = [
  { id: "default-1", message: "Free delivery within Nairobi · Private fittings by appointment", link_path: null },
];

async function AnnouncementBar() {
  const items = await getCurrentAnnouncements();
  return <AnnouncementTicker items={items.length > 0 ? items : DEFAULT_ANNOUNCEMENTS} />;
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-ivory/90 backdrop-blur">
      <Suspense fallback={<AnnouncementTicker items={DEFAULT_ANNOUNCEMENTS} />}>
        <AnnouncementBar />
      </Suspense>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-baseline gap-2" aria-label={`${site.name} home`}>
          <span className="whitespace-nowrap font-display text-2xl tracking-wide sm:text-3xl">
            <span className="mr-1.5 text-lg sm:text-xl">The</span>Red <em className="text-wine">Lady</em>
          </span>
          <span className="hidden text-[10px] uppercase tracking-[0.35em] text-stone sm:inline">Boutique</span>
        </Link>
        <nav className="flex items-center gap-4 text-[11px] uppercase tracking-[0.18em] sm:gap-7 sm:text-xs">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`hover:text-wine ${n.label === "Visit us" || n.label === "Shop all" ? "hidden sm:inline" : ""}`}>
              {n.label}
            </Link>
          ))}
          <BagLink />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { location, contacts, socials } = site;
  return (
    <footer className="mt-24 bg-ink text-ivory/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <p className="font-display text-3xl text-ivory">
            <span className="mr-1.5 text-xl">The</span>Red <em className="text-[#e0a3ad]">Lady</em>
          </p>
          <p className="mt-3 text-sm leading-relaxed">{site.tagline}.</p>
        </div>
        <div className="text-sm leading-relaxed">
          <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-ivory">Visit</p>
          <p>{location.line1}</p>
          <p>{location.line2}</p>
          <p>{location.city}</p>
        </div>
        <div className="space-y-1 text-sm">
          <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-ivory">Contact</p>
          <p>
            WhatsApp: <ContactLink href={whatsappUrl()}>{contacts.phoneDisplay}</ContactLink>
          </p>
          <p>
            Call: <ContactLink href={`tel:+${contacts.whatsappNumber}`}>{contacts.phoneDisplay}</ContactLink>
          </p>
          <p>
            Email: <ContactLink href={`mailto:${contacts.email}`}>{contacts.email}</ContactLink>
          </p>
        </div>
        <div className="space-y-1 text-sm">
          <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-ivory">Follow</p>
          {socials.map((s) => (
            <p key={s.name}>
              {s.name}: <ContactLink href={s.url}>{s.handle}</ContactLink>
            </p>
          ))}
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-ivory/50 sm:flex-row sm:justify-between sm:px-8">
          <p>
            © {site.name}. All prices in Kenyan Shillings (KSh).{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-ivory">
              Privacy Notice
            </Link>
          </p>
          {!site.contactsAreReal && <p>Portfolio demo: the address, contacts and brands shown are imaginary.</p>}
        </div>
      </div>
    </footer>
  );
}
