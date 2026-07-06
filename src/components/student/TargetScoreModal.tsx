"use client";

import { useState, useTransition } from "react";
import { Target } from "lucide-react";
import { setTargetBand } from "@/app/student/actions";

const BANDS = [5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

/**
 * Mandatory on first login. Rendered by the student layout whenever
 * `targetBand` is null, so it re-appears every session until a band is set.
 * There is intentionally no dismiss/close control.
 */
export function TargetScoreModal({ targetBand }: { targetBand: number | null }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  if (targetBand !== null) return null;

  const save = () => {
    if (selected === null) return;
    startTransition(() => {
      void setTargetBand(selected);
    });
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-active text-primary">
          <Target size={26} />
        </div>
        <h2 className="font-display text-2xl font-bold text-ink">Set your target band</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Pick the IELTS band score you&apos;re aiming for. We&apos;ll track your progress toward it.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {BANDS.map((b) => (
            <button
              key={b}
              onClick={() => setSelected(b)}
              className={`rounded-xl py-3 text-sm font-semibold transition ${
                selected === b ? "bg-primary text-white" : "bg-canvas text-ink hover:bg-active"
              }`}
            >
              {b.toFixed(1)}
            </button>
          ))}
        </div>

        <button
          onClick={save}
          disabled={selected === null || pending}
          className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary-600 disabled:opacity-50"
        >
          {pending ? "Saving…" : "Continue"}
        </button>
      </div>
    </div>
  );
}
