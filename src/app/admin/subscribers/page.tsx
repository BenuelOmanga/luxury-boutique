import { connection } from "next/server";
import { Suspense } from "react";
import { SubscriberRemove } from "@/components/admin/AnnouncementActions";
import { requireAdmin } from "@/lib/auth";

const when = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });

type Row = { id: string; email: string | null; phone: string | null; created_at: string };

export default function SubscribersPage() {
  return (
    <div>
      <h1 className="text-3xl font-semibold">Subscribers</h1>
      <p className="mt-1 text-lg text-stone">
        Shoppers who signed up on the website for updates and agreed to receive them. Only message them about the
        shop, and remove anyone who asks to stop.
      </p>
      <Suspense fallback={<p className="mt-8 text-lg text-stone">Loading…</p>}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  const { supabase } = await requireAdmin();
  await connection();
  const { data } = await supabase
    .from("subscribers")
    .select("id, email, phone, created_at")
    .order("created_at", { ascending: false })
    .limit(1000);
  const rows = (data ?? []) as Row[];
  if (rows.length === 0) return <p className="mt-16 text-center text-lg text-stone">No one has signed up yet.</p>;
  const emails = rows.map((r) => r.email).filter(Boolean).join(", ");

  return (
    <div className="mt-6">
      <p className="text-lg">
        <strong>{rows.length}</strong> {rows.length === 1 ? "person" : "people"} signed up.
      </p>
      {emails && (
        <details className="mt-3 rounded-lg bg-sand p-4">
          <summary className="cursor-pointer text-lg">Show all emails (to copy into an email)</summary>
          <p className="mt-2 select-all break-all text-base">{emails}</p>
        </details>
      )}
      <ul className="mt-6 divide-y divide-ink/10 rounded-xl border border-ink/10">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="text-lg">
              {r.email && <p className="break-all">{r.email}</p>}
              {r.phone && (
                <p>
                  <a href={`https://wa.me/${r.phone.slice(1)}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {r.phone}
                  </a>{" "}
                  <span className="text-stone">(WhatsApp)</span>
                </p>
              )}
              <p className="text-sm text-stone">Joined {when.format(new Date(r.created_at))}</p>
            </div>
            <SubscriberRemove id={r.id} who={r.email ?? r.phone ?? "this person"} />
          </li>
        ))}
      </ul>
    </div>
  );
}
