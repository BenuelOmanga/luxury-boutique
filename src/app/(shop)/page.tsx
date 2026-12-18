import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ContactLink, whatsappUrl } from "@/components/Contact";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { HeroSlider } from "@/components/HeroSlider";
import { SubscribeForm } from "@/components/SubscribeForm";
import { getLiveProducts } from "@/lib/data";
import { getHeroSlides } from "@/lib/home-data";
import { site } from "@/lib/site";
import { totalStock } from "@/lib/stock";

const tiles = [
  { label: "Dresses", href: "/shop?dept=women&category=Dresses", img: "/demo/ivory-acacia-cobalt-satin-wrap-dress.jpg" },
  { label: "Evening Gowns", href: "/shop?dept=women&category=Evening%20Gowns", img: "/demo/coral-savanna-emerald-tulle-evening-gown.jpg" },
  { label: "Handbags", href: "/shop?dept=women&category=Handbags", img: "/demo/ivory-acacia-scarlet-beaded-evening-bag.jpg" },
  { label: "Shoes", href: "/shop?dept=women&category=Shoes", img: "/demo/mara-lumiere-ruby-leather-slingback-heels.jpg" },
  { label: "Jackets & Coats", href: "/shop?dept=women&category=Jackets%20%26%20Coats", img: "/demo/velvet-baobab-champagne-cashmere-blend-cape-coat.jpg" },
  { label: "The Men's Edit", href: "/shop?dept=men", img: "/demo/kifaru-bespoke-burgundy-wool-three-piece-suit.jpg" },
];

const promises = [
  { title: "Hand-picked pieces", text: "Every item is chosen for quality, fit and finish." },
  { title: "Free Nairobi delivery", text: "Same-day delivery within Nairobi on orders before 2 pm." },
  { title: "Private fittings", text: "Book a quiet fitting at our Westlands studio." },
  { title: "Styling on WhatsApp", text: "Send us a photo of the occasion and we'll suggest a look." },
];

export default function HomePage() {
  return (
    <>
      {/* Welcome */}
      <section className="overflow-hidden border-b border-ink/10">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-8 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:py-20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-wine">Karibu · Welcome to {site.name}</p>
            <h1 className="mt-6 font-display text-5xl leading-[1.04] sm:text-7xl">
              Dressed for the <em className="text-wine">moment</em> that matters.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ink/70">
              Nairobi&apos;s home for statement gowns, effortless day dresses and the pieces celebrities
              reach for. Hand-picked, beautifully made, and delivered across Kenya.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/shop?dept=women" className="bg-wine px-8 py-4 text-xs uppercase tracking-[0.25em] text-ivory transition-opacity hover:opacity-90">
                Shop women
              </Link>
              <Link href="/shop?dept=men" className="border border-ink px-8 py-4 text-xs uppercase tracking-[0.25em] transition-colors hover:bg-ink hover:text-ivory">
                The men&apos;s edit
              </Link>
            </div>
            <a href="#updates" className="mt-6 inline-block text-xs uppercase tracking-[0.25em] text-wine underline underline-offset-8 hover:text-ink">
              ✉ Get updates on new arrivals &amp; offers
            </a>
          </div>
          <div className="order-first lg:order-last">
            <Suspense fallback={<div className="aspect-[4/5] animate-pulse bg-sand shadow-xl sm:aspect-[5/6]" />}>
              <Showcase />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Promises */}
      <section className="border-b border-ink/10 bg-sand/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {promises.map((p) => (
            <div key={p.title}>
              <p className="font-display text-xl">{p.title}</p>
              <p className="mt-1 text-sm text-ink/60">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <h2 className="font-display text-3xl sm:text-4xl">Shop by category</h2>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {tiles.map((t) => (
            <Link key={t.label} href={t.href} className="group">
              <div className="relative aspect-[3/4] overflow-hidden bg-sand">
                <Image src={t.img} alt="" fill sizes="(min-width: 1024px) 16vw, 45vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <p className="mt-3 text-xs uppercase tracking-[0.2em] group-hover:text-wine">{t.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <SectionHead title="New arrivals" href="/shop" />
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <ProductRow filters={{ department: "women", limit: 8 }} />
        </Suspense>
      </section>

      {/* Celebrity edit */}
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <p className="text-[11px] uppercase tracking-[0.35em] text-[#e0a3ad]">For the red carpet</p>
          <div className="mt-3 flex items-end justify-between">
            <h2 className="font-display text-3xl sm:text-5xl">The men&apos;s celebrity edit</h2>
            <Link href="/shop?dept=men" className="text-xs uppercase tracking-[0.2em] text-ivory/70 hover:text-ivory">View all</Link>
          </div>
          <p className="mt-4 max-w-xl text-sm text-ivory/60">
            Bespoke suits, dinner jackets and evening shoes, tailored for premieres, weddings and award nights.
          </p>
          <div className="mt-10 [&_p]:text-ivory/90">
            <Suspense fallback={<ProductGridSkeleton count={4} />}>
              <ProductRow filters={{ department: "men", limit: 4 }} />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Almost gone */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHead title="Almost gone" href="/shop" subtitle="Only a few pieces left of these favourites." />
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <AlmostGone />
        </Suspense>
      </section>

      {/* Get updates */}
      <section id="updates" className="scroll-mt-28 bg-wine text-ivory">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-ivory/70">The Red Lady list</p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">Be the first to know.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/75">
              New arrivals, private sale days, holiday opening hours and styling events. No spam, only what&apos;s worth
              your time.
            </p>
          </div>
          <SubscribeForm />
        </div>
      </section>

      {/* Visit us */}
      <section id="visit" className="scroll-mt-28 border-t border-ink/10 bg-sand/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-wine">Visit the studio</p>
            <h2 className="mt-3 font-display text-4xl">Come and try it on.</h2>
            <address className="mt-6 not-italic leading-relaxed text-ink/80">
              {site.location.line1}
              <br />
              {site.location.line2}
              <br />
              {site.location.city}
            </address>
            <dl className="mt-8 space-y-2 text-sm">
              {site.location.hours.map((h) => (
                <div key={h.days} className="flex max-w-sm justify-between gap-6 border-b border-ink/10 pb-2">
                  <dt className="text-ink/60">{h.days}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col justify-between gap-8 bg-ivory p-8 shadow-sm">
            <div className="space-y-4">
              <p className="font-display text-2xl">Talk to a stylist</p>
              <p className="text-sm text-ink/70">
                Questions about sizes, delivery or a special occasion? We usually reply within the hour.
              </p>
              <ul className="space-y-2 text-sm">
                <li>WhatsApp: <ContactLink href={whatsappUrl("Hello Red Lady, I'd like help choosing an outfit.")}>{site.contacts.phoneDisplay}</ContactLink></li>
                <li>Email: <ContactLink href={`mailto:${site.contacts.email}`}>{site.contacts.email}</ContactLink></li>
                {site.socials.map((s) => (
                  <li key={s.name}>{s.name}: <ContactLink href={s.url}>{s.handle}</ContactLink></li>
                ))}
              </ul>
            </div>
            <ContactLink
              href={whatsappUrl("Hello Red Lady, I'd like help choosing an outfit.")}
              className="block bg-[#1f7a4d] px-6 py-4 text-center text-xs uppercase tracking-[0.25em] text-white hover:opacity-90"
            >
              Chat with us on WhatsApp
            </ContactLink>
          </div>
        </div>
      </section>
    </>
  );
}

async function Showcase() {
  const slides = await getHeroSlides(5);
  return <HeroSlider slides={slides} seconds={10} />;
}

function SectionHead({ title, href, subtitle }: { title: string; href: string; subtitle?: string }) {
  return (
    <div className="mb-10 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-3xl sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-2 text-sm text-stone">{subtitle}</p>}
      </div>
      <Link href={href} className="shrink-0 text-xs uppercase tracking-[0.2em] text-stone hover:text-ink">
        View all
      </Link>
    </div>
  );
}

const grid = "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4";

async function ProductRow({ filters }: { filters: Parameters<typeof getLiveProducts>[0] }) {
  const products = await getLiveProducts(filters);
  if (products.length === 0) return <p className="text-sm text-stone">New pieces are arriving soon.</p>;
  return (
    <div className={grid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

async function AlmostGone() {
  const products = (await getLiveProducts())
    .filter((p) => {
      const t = totalStock(p.product_sizes);
      return t > 0 && t <= 5;
    })
    .slice(0, 4);
  if (products.length === 0) return <p className="text-sm text-stone">Everything is well stocked right now.</p>;
  return (
    <div className={grid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
