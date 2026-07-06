import { prisma } from "@/lib/prisma";
import { gradeSubmission } from "@/app/admin/actions";

const BANDS = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

export default async function GradingPage() {
  const pending = await prisma.submission.findMany({
    where: { status: "PENDING_REVIEW", skill: { in: ["WRITING", "SPEAKING"] } },
    orderBy: { submittedAt: "asc" },
    include: { student: { select: { fullName: true } }, test: { select: { title: true, skill: true, promptText: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-ink">Grading</h1>

      {pending.length === 0 ? (
        <div className="card p-8 text-center text-sm text-ink-muted">Nothing awaiting review. Nice.</div>
      ) : (
        <div className="space-y-4">
          {pending.map((s) => {
            const answer = (s.answers as Record<string, string> | null) ?? {};
            const response = answer.response ?? Object.values(answer).join("\n\n");
            return (
              <div key={s.id} className="card p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-ink">{s.test.title}</p>
                    <p className="text-xs text-ink-muted">
                      {s.student.fullName} · {s.test.skill.toLowerCase()}
                    </p>
                  </div>
                </div>

                {s.test.promptText ? <p className="mb-3 rounded-lg bg-canvas p-3 text-sm text-ink">{s.test.promptText}</p> : null}
                <p className="mb-4 whitespace-pre-wrap rounded-lg border border-canvas p-3 text-sm text-ink">{response || "—"}</p>

                <form action={gradeSubmission} className="flex flex-wrap items-end gap-3">
                  <input type="hidden" name="submissionId" value={s.id} />
                  <label>
                    <span className="mb-1 block text-xs font-semibold text-ink-muted">Band</span>
                    <select name="bandScore" className="rounded-lg border border-canvas px-3 py-2 text-sm focus:border-primary focus:outline-none">
                      {BANDS.map((b) => (
                        <option key={b} value={b}>
                          {b.toFixed(1)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex-1">
                    <span className="mb-1 block text-xs font-semibold text-ink-muted">Feedback</span>
                    <input name="feedback" className="w-full rounded-lg border border-canvas px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                  </label>
                  <button className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-600">
                    Award &amp; notify
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
