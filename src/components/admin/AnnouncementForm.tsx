"use client";

import { useActionState, useState } from "react";
import { addAnnouncement, type AnnouncementState } from "@/app/actions/admin";
import { ANNOUNCEMENT_LINKS } from "@/lib/announcements";

const input = "mt-2 w-full rounded-lg border border-ink/20 bg-white px-4 py-4 text-lg outline-none focus:border-ink";

export function AnnouncementForm() {
  const [state, action, pending] = useActionState<AnnouncementState, FormData>(addAnnouncement, {});

  return (
    // key: clear the form after each successful save
    <form key={state.saved ?? 0} action={action} className="space-y-5 rounded-xl border border-ink/10 p-5">
      <h2 className="text-2xl font-medium">Add an announcement</h2>
      {state.error && <p role="alert" className="rounded-lg bg-wine/10 p-3 text-lg text-wine">{state.error}</p>}
      {state.saved ? <p role="status" className="rounded-lg bg-green-50 p-3 text-lg text-green-900">✓ Saved. It&apos;s on the website now (if its dates have started).</p> : null}
      <label className="block">
        <span className="text-lg">Message</span>
        <MessageBox />
      </label>
      <label className="block">
        <span className="text-lg">When tapped, open</span>
        <select name="link" className={input} defaultValue="">
          {ANNOUNCEMENT_LINKS.map((l) => (
            <option key={l.path} value={l.path}>{l.label}</option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-lg">Show from <span className="text-stone">(optional)</span></span>
          <input type="date" name="from" className={input} />
        </label>
        <label className="block">
          <span className="text-lg">Show until <span className="text-stone">(optional, included)</span></span>
          <input type="date" name="until" className={input} />
        </label>
      </div>
      <p className="text-stone">Leave the dates empty to show it straight away until you hide or delete it.</p>
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-ink py-5 text-xl text-ivory disabled:opacity-60">
        {pending ? "Saving…" : "Add announcement"}
      </button>
    </form>
  );
}

function MessageBox() {
  const [text, setText] = useState("");
  return (
    <>
      <textarea name="message" required maxLength={140} rows={2} onChange={(e) => setText(e.target.value)}
        placeholder="e.g. 20% off all evening gowns this weekend" className={input} />
      <span className="mt-1 block text-right text-sm text-stone">{text.length}/140</span>
    </>
  );
}
