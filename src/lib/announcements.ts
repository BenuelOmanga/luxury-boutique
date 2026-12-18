/** Shop pages an announcement can link to (kept to a fixed list on purpose). */
export const ANNOUNCEMENT_LINKS = [
  { path: "", label: "No link" },
  { path: "/shop", label: "Shop all" },
  { path: "/shop?dept=women", label: "Women" },
  { path: "/shop?dept=men", label: "Men" },
  { path: "/shop?dept=women&category=Evening%20Gowns", label: "Evening gowns" },
  { path: "/shop?dept=women&category=Dresses", label: "Dresses" },
  { path: "/#visit", label: "Visit us / opening hours" },
  { path: "/#updates", label: "Sign up for updates" },
];

const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** "2026-12-24" -> start of that day in Nairobi (UTC+3, no daylight saving). */
export function nairobiStartOfDay(date: string): string | null {
  if (!DATE.test(date)) return null;
  const d = new Date(`${date}T00:00:00+03:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** "2026-12-26" -> the moment that day ends in Nairobi (so the date is included). */
export function nairobiEndOfDay(date: string): string | null {
  const start = nairobiStartOfDay(date);
  return start ? new Date(new Date(start).getTime() + 86_400_000).toISOString() : null;
}

export type AnnouncementInput = { message: string; link_path: string | null; starts_at: string | null; ends_at: string | null };

export function validateAnnouncement(raw: { message: unknown; link: unknown; from: unknown; until: unknown }):
  | { ok: true; value: AnnouncementInput }
  | { ok: false; error: string } {
  const message = typeof raw.message === "string" ? raw.message.trim().replace(/\s+/g, " ") : "";
  if (!message) return { ok: false, error: "Please write the announcement." };
  if (message.length > 140) return { ok: false, error: "Please keep it to 140 letters or fewer so it fits on phones." };
  const link = typeof raw.link === "string" ? raw.link : "";
  if (!ANNOUNCEMENT_LINKS.some((l) => l.path === link)) return { ok: false, error: "Please choose a link from the list." };
  const from = typeof raw.from === "string" && raw.from ? nairobiStartOfDay(raw.from) : null;
  const until = typeof raw.until === "string" && raw.until ? nairobiEndOfDay(raw.until) : null;
  if (raw.from && !from) return { ok: false, error: "Please pick a valid start date." };
  if (raw.until && !until) return { ok: false, error: "Please pick a valid end date." };
  if (from && until && until <= from) return { ok: false, error: "The end date must be on or after the start date." };
  return { ok: true, value: { message, link_path: link || null, starts_at: from, ends_at: until } };
}
