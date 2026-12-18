import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-32 text-center">
      <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Not found</p>
      <h1 className="mt-4 font-display text-4xl">This piece is no longer available.</h1>
      <Link href="/shop" className="mt-8 border border-ink px-8 py-3 text-xs uppercase tracking-[0.25em] hover:bg-ink hover:text-ivory">
        Back to the collection
      </Link>
    </main>
  );
}
