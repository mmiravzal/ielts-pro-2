"use client";

import { useState } from "react";

/** Writing/Speaking response form. Posts to the practice API as PENDING_REVIEW. */
export function WritingSubmission({ testId, title, prompt }: { testId: string; title: string; prompt: string | null }) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "submitting" | "done">("idle");

  const submit = async () => {
    setState("submitting");
    await fetch(`/api/practice/${testId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: { response: text } }),
    });
    setState("done");
  };

  return (
    <div className="card mx-2 p-6">
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {prompt ? <p className="mt-2 rounded-lg bg-canvas p-3 text-sm text-ink">{prompt}</p> : null}

      {state === "done" ? (
        <div className="mt-4 rounded-lg bg-active/50 p-4 text-sm text-ink">
          Submitted for review. You&apos;ll get an inbox message when your teacher grades it.
        </div>
      ) : (
        <>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={12}
            placeholder="Write your response…"
            className="mt-4 w-full rounded-lg border border-canvas p-3 text-sm focus:border-primary focus:outline-none"
          />
          <button
            onClick={submit}
            disabled={!text.trim() || state === "submitting"}
            className="mt-3 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-50"
          >
            {state === "submitting" ? "Submitting…" : "Submit for review"}
          </button>
        </>
      )}
    </div>
  );
}
