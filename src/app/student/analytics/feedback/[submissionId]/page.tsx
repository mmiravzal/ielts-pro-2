import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatBand } from "@/lib/utils";

export default async function FeedbackPage({ params }: { params: { submissionId: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const submission = await prisma.submission.findFirst({
    where: { id: params.submissionId, studentId: user.id },
    include: { test: { select: { title: true, promptText: true } } },
  });
  if (!submission) notFound();

  const answer = (submission.answers as Record<string, string> | null) ?? {};

  return (
    <div className="mx-2 max-w-2xl space-y-4">
      <Link href="/student/analytics" className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-primary">
        <ArrowLeft size={16} /> Back to analytics
      </Link>

      <div className="card p-6">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-semibold text-ink">{submission.test.title}</p>
          <span className="font-display text-3xl font-bold text-primary">{formatBand(submission.bandScore)}</span>
        </div>
        {submission.test.promptText ? <p className="mt-3 rounded-lg bg-canvas p-3 text-sm text-ink">{submission.test.promptText}</p> : null}

        <p className="mt-4 text-xs font-semibold uppercase text-ink-muted">Your response</p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{answer.response ?? "—"}</p>

        <p className="mt-5 text-xs font-semibold uppercase text-ink-muted">Teacher feedback</p>
        <p className="mt-1 text-sm text-ink">{submission.feedback ?? "No comments left."}</p>
      </div>
    </div>
  );
}
