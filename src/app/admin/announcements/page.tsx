import { connection } from "next/server";
import { Suspense } from "react";
import { AnnouncementActions } from "@/components/admin/AnnouncementActions";
import { AnnouncementForm } from "@/components/admin/AnnouncementForm";
import { ANNOUNCEMENT_LINKS } from "@/lib/announcements";
import { requireAdmin } from "@/lib/auth";

const day = new Intl.DateTimeFormat("en-KE", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });

type Row = { id: string; message: string; link_path: string | null; starts_at: string | null; ends_at: string | null; is_active: boolean };

export default function AnnouncementsPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold">Announcements</h1>
        <p className="mt-1 text-lg text-stone">
          Short messages that slide across the top of every page: offers, holiday opening hours, events. If none are
          showing, the shop shows &ldquo;Free delivery within Nairobi · Private fittings by appointment&rdquo;.
        </p>
      </div>
      <AnnouncementForm />
      <Suspense fallback={<p className="text-lg text-stone">Loading…</p>}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  const { supabase } = await requireAdmin();
  await connection();
  const { data } = await supabase
    .from("announcements")
    .select("id, message, link_path, starts_at, ends_at, is_active")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as Row[];
  const now = new Date().toISOString();
  if (rows.length === 0) return <p className="text-lg text-stone">No announcements yet.</p>;

  return (
    <section>
      <h2 className="text-2xl font-medium">Your announcements</h2>
      <ul className="mt-4 space-y-3">
        {rows.map((a) => {
          const [label, cls] = !a.is_active
            ? ["Hidden", "bg-sand text-stone"]
            : a.ends_at && a.ends_at <= now
              ? ["Ended", "bg-sand text-stone"]
              : a.starts_at && a.starts_at > now
                ? ["Scheduled", "bg-gold/15 text-ink"]
                : ["Showing now", "bg-green-100 text-green-900"];
          const lastDay = a.ends_at ? new Date(new Date(a.ends_at).getTime() - 1) : null;
          return (
            <li key={a.id} className="rounded-xl border border-ink/10 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="text-lg">{a.message}</p>
                <span className={`rounded-full px-3 py-1 text-sm ${cls}`}>{label}</span>
              </div>
              <p className="mt-1 text-stone">
                {a.starts_at ? `From ${day.format(new Date(a.starts_at))}` : "From now"}
                {lastDay ? ` until ${day.format(lastDay)}` : ", no end date"}
                {a.link_path ? ` · tapping opens ${ANNOUNCEMENT_LINKS.find((l) => l.path === a.link_path)?.label ?? a.link_path}` : ""}
              </p>
              <div className="mt-3">
                <AnnouncementActions id={a.id} active={a.is_active} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
