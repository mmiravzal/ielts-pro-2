import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { rawToBand } from "@/lib/scoring";

/**
 * Receives answers from the sandboxed test and records a graded Submission.
 *   Reading/Listening -> auto-scored against answerKey, band derived.
 *   Writing/Speaking  -> stored as PENDING_REVIEW for a teacher.
 */
export async function POST(req: Request, { params }: { params: { testId: string } }) {
  let session;
  try {
    session = await requireUser(["STUDENT"]);
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { answers } = (await req.json()) as { answers: Record<string, string | string[]> };
  const test = await prisma.practiceTest.findUnique({ where: { id: params.testId } });
  if (!test) return NextResponse.json({ error: "not found" }, { status: 404 });

  const autoScored = test.skill === "READING" || test.skill === "LISTENING";

  if (autoScored) {
    const key = (test.answerKey as Record<string, string | string[]>) ?? {};
    const total = Object.keys(key).length;
    let correct = 0;
    for (const [q, expected] of Object.entries(key)) {
      if (matches(answers[q], expected)) correct++;
    }
    const band = rawToBand(correct, total || 40);

    await prisma.submission.create({
      data: {
        studentId: session.id,
        testId: test.id,
        skill: test.skill,
        status: "AUTO_SCORED",
        answers,
        correctCount: correct,
        totalCount: total,
        bandScore: band,
        submittedAt: new Date(),
      },
    });

    return NextResponse.json({ correctCount: correct, totalCount: total, bandScore: band });
  }

  // Writing / Speaking: hold for the teacher.
  await prisma.submission.create({
    data: {
      studentId: session.id,
      testId: test.id,
      skill: test.skill,
      status: "PENDING_REVIEW",
      answers,
      submittedAt: new Date(),
    },
  });

  return NextResponse.json({ correctCount: 0, totalCount: 0, bandScore: null, pendingReview: true });
}

function matches(given: string | string[] | undefined, expected: string | string[]): boolean {
  const norm = (v: string) => v.trim().toLowerCase();
  if (Array.isArray(expected)) {
    const g = Array.isArray(given) ? given.map(norm).sort() : given ? [norm(given)] : [];
    const e = expected.map(norm).sort();
    return g.length === e.length && g.every((v, i) => v === e[i]);
  }
  return given !== undefined && !Array.isArray(given) && norm(given) === norm(expected);
}
