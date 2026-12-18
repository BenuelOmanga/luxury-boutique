"use client";

import { useRef, useTransition } from "react";

/**
 * A button that asks "Are you sure?" in a clear pop-up before it acts.
 */
export function ConfirmButton({
  label,
  question,
  detail,
  confirmLabel,
  onConfirm,
  danger = false,
  className = "",
}: {
  label: string;
  question: string;
  detail?: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  danger?: boolean;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className}>
        {label}
      </button>
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,26rem)] rounded-2xl p-0 backdrop:bg-ink/50"
        onClick={(e) => {
          if (e.target === dialog.current && !pending) dialog.current?.close();
        }}
      >
        <div className="p-6">
          <p className="text-xl font-medium">{question}</p>
          {detail && <p className="mt-2 text-stone">{detail}</p>}
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              disabled={pending}
              onClick={() => startTransition(() => onConfirm())}
              className={`rounded-lg py-4 text-lg text-white disabled:opacity-60 ${
                danger ? "bg-wine" : "bg-ink"
              }`}
            >
              {pending ? "Please wait…" : confirmLabel}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => dialog.current?.close()}
              className="rounded-lg border border-ink/20 py-4 text-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
