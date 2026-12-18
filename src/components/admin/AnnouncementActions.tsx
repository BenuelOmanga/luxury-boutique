"use client";

import { deleteAnnouncement, deleteSubscriber, setAnnouncementActive } from "@/app/actions/admin";
import { ConfirmButton } from "./ConfirmButton";

const btn = "rounded-lg border px-4 py-3 text-base";

export function AnnouncementActions({ id, active }: { id: string; active: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      <ConfirmButton
        label={active ? "Hide" : "Show again"}
        question={active ? "Hide this announcement?" : "Show this announcement again?"}
        confirmLabel={active ? "Hide it" : "Show it"}
        onConfirm={() => setAnnouncementActive(id, !active)}
        className={`${btn} border-ink/20`}
      />
      <ConfirmButton
        label="Delete"
        question="Delete this announcement for good?"
        confirmLabel="Delete"
        danger
        onConfirm={() => deleteAnnouncement(id)}
        className={`${btn} border-wine/30 text-wine`}
      />
    </div>
  );
}

export function SubscriberRemove({ id, who }: { id: string; who: string }) {
  return (
    <ConfirmButton
      label="Remove"
      question={`Remove ${who} from the list?`}
      detail="Do this when someone asks to stop receiving updates."
      confirmLabel="Remove"
      danger
      onConfirm={() => deleteSubscriber(id)}
      className={`${btn} border-wine/30 text-wine`}
    />
  );
}
