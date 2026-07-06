import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SandboxedTest } from "@/components/student/SandboxedTest";
import { WritingSubmission } from "@/components/student/WritingSubmission";

export default async function RunTestPage({ params }: { params: { skill: string; testId: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const test = await prisma.practiceTest.findUnique({
    where: { id: params.testId },
    include: { assignments: { where: { groupId: user.groupId ?? "" }, select: { id: true } } },
  });

  if (!test) notFound();
  // Enforce group-scoped visibility: no assignment to your group => no access.
  if (test.assignments.length === 0) redirect("/student/practice");

  // Writing/Speaking use a response form; Reading/Listening use the sandbox.
  if (test.skill === "WRITING" || test.skill === "SPEAKING") {
    return <WritingSubmission testId={test.id} title={test.title} prompt={test.promptText} />;
  }

  if (!test.htmlContent) {
    return <div className="card m-2 p-8 text-center text-sm text-ink-muted">This test has no runnable content.</div>;
  }

  return <SandboxedTest testId={test.id} html={test.htmlContent} title={test.title} />;
}
