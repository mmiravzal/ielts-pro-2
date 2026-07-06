import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Skill } from "@prisma/client";

const VALID: Record<string, Skill> = {
  reading: "READING",
  listening: "LISTENING",
  writing: "WRITING",
  speaking: "SPEAKING",
};

export default async function SkillListPage({ params }: { params: { skill: string } }) {
  const skill = VALID[params.skill];
  if (!skill) notFound();

  const user = await getCurrentUser();
  if (!user) return null;

  const tests = user.groupId
    ? await prisma.practiceTest.findMany({
        where: { skill, assignments: { some: { groupId: user.groupId } } },
        orderBy: { createdAt: "desc" },
        include: { submissions: { where: { studentId: user.id }, select: { id: true } } },
      })
    : [];

  return (
    <div className="px-2">
      <h1 className="mb-4 font-display text-xl font-bold capitalize text-ink">{params.skill} practice</h1>

      {tests.length === 0 ? (
        <div className="card p-8 text-center text-sm text-ink-muted">No {params.skill} tests assigned to your group yet.</div>
      ) : (
        <ul className="space-y-3">
          {tests.map((t) => {
            const done = t.submissions.length > 0;
            return (
              <li key={t.id}>
                <Link
                  href={`/student/practice/${params.skill}/${t.id}`}
                  className="card flex items-center justify-between p-4 transition hover:shadow-lg"
                >
                  <div className="flex items-center gap-3">
                    {done ? <CheckCircle2 className="text-chart-green" size={20} /> : <Circle className="text-ink-muted" size={20} />}
                    <div>
                      <p className="font-semibold text-ink">{t.title}</p>
                      <p className="text-xs text-ink-muted">
                        {t.durationMins ? `${t.durationMins} mins` : ""} {t.questionCount ? `· ${t.questionCount} questions` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-primary">{done ? "Retake" : "Start"}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
