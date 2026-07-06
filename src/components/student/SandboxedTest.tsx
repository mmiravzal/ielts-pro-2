"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Runs teacher-uploaded HTML in an isolated iframe.
 *
 * sandbox="allow-scripts" WITHOUT allow-same-origin means the frame is a
 * unique opaque origin: it cannot read the parent DOM, our cookies, or our
 * session. The only channel is postMessage, so the test can run its own JS
 * yet still hand answers back safely. This is the "synchronized, sandboxed
 * context" — the main app is never rewritten or navigated.
 */

const BRIDGE = `
<script>
(function () {
  function collect() {
    var out = {};
    document.querySelectorAll("[name]").forEach(function (el) {
      if (el.type === "radio" || el.type === "checkbox") {
        if (el.checked) {
          if (out[el.name]) out[el.name] = [].concat(out[el.name], el.value);
          else out[el.name] = el.value;
        }
      } else {
        out[el.name] = el.value;
      }
    });
    return out;
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-submit-test]");
    if (t) {
      e.preventDefault();
      parent.postMessage({ type: "ielts:submit", answers: collect() }, "*");
    }
  });
})();
<\/script>
`;

type Result = { correctCount: number; totalCount: number; bandScore: number | null };

export function SandboxedTest({ testId, html, title }: { testId: string; html: string; title: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<"running" | "submitting" | "done">("running");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    async function onMessage(e: MessageEvent) {
      if (e.data?.type !== "ielts:submit") return;
      setStatus("submitting");
      const res = await fetch(`/api/practice/${testId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: e.data.answers }),
      });
      const data = (await res.json()) as Result;
      setResult(data);
      setStatus("done");
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [testId]);

  return (
    <div className="px-2">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-canvas px-5 py-3">
          <p className="font-display font-semibold text-ink">{title}</p>
          {status === "submitting" ? <span className="text-sm text-ink-muted">Submitting…</span> : null}
        </div>
        <iframe
          ref={iframeRef}
          title={title}
          sandbox="allow-scripts"
          srcDoc={html + BRIDGE}
          className="h-[70vh] w-full border-0 bg-white"
        />
      </div>

      {status === "done" && result ? (
        <div className="card mt-4 p-6 text-center">
          <p className="font-display text-lg font-semibold text-ink">Submitted</p>
          <p className="mt-1 text-sm text-ink-muted">
            {result.correctCount}/{result.totalCount} correct
            {result.bandScore !== null ? ` · band ${result.bandScore.toFixed(1)}` : ""}
          </p>
          <a href="/student/dashboard" className="mt-4 inline-block rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white">
            Back to dashboard
          </a>
        </div>
      ) : null}
    </div>
  );
}
