import { describe, expect, it } from "vitest";
import { nairobiEndOfDay, nairobiStartOfDay, validateAnnouncement } from "@/lib/announcements";

describe("Nairobi dates", () => {
  it("starts at midnight Nairobi time (21:00 UTC the day before)", () => {
    expect(nairobiStartOfDay("2026-12-24")).toBe("2026-12-23T21:00:00.000Z");
    expect(nairobiEndOfDay("2026-12-26")).toBe("2026-12-26T21:00:00.000Z");
    expect(nairobiStartOfDay("2026-13-01")).toBeNull();
    expect(nairobiStartOfDay("yesterday")).toBeNull();
  });
});

describe("validateAnnouncement", () => {
  it("accepts a message with dates and a listed link", () => {
    const r = validateAnnouncement({ message: "  Open 10am–4pm on Boxing Day ", link: "/#visit", from: "2026-12-24", until: "2026-12-26" });
    expect(r.ok && r.value).toEqual({
      message: "Open 10am–4pm on Boxing Day",
      link_path: "/#visit",
      starts_at: "2026-12-23T21:00:00.000Z",
      ends_at: "2026-12-26T21:00:00.000Z",
    });
  });
  it("allows a single-day announcement and no dates", () => {
    expect(validateAnnouncement({ message: "Sale", link: "", from: "2026-12-24", until: "2026-12-24" }).ok).toBe(true);
    const r = validateAnnouncement({ message: "Sale", link: "", from: "", until: "" });
    expect(r.ok && r.value.starts_at).toBeNull();
  });
  it("rejects empty, too long, unknown links and backwards dates", () => {
    expect(validateAnnouncement({ message: " ", link: "", from: "", until: "" }).ok).toBe(false);
    expect(validateAnnouncement({ message: "x".repeat(141), link: "", from: "", until: "" }).ok).toBe(false);
    expect(validateAnnouncement({ message: "Hi", link: "https://evil.example", from: "", until: "" }).ok).toBe(false);
    expect(validateAnnouncement({ message: "Hi", link: "", from: "2026-12-26", until: "2026-12-24" }).ok).toBe(false);
  });
});
