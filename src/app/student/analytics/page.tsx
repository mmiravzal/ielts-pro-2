import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getSkillTrend } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";
import { ListeningChart } from "@/components/student/ListeningChart";
import { formatBand } from "@/lib/utils";

export default async function StudentAnalytics() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [reading, listening, writing, speaking] = await Promise.all([
    getSkillTrend(user.id, "READING"),
    getSkillTrend(user.id, "LISTENING"),
    getSkillTrend(user.id, "WRITING"),
    getSkillTrend(user.id, "SPEAKING"),
  ]);

  // Writing/Speaking: graded submissions carry a band + teacher feedback link.
  const graded = await prisma.submission.findMany({
    where: { studentId: user.id, skill: { in: ["WRITING", "SPEAKING"] }, status: "GRADED" },
    orderBy: { gradedAt: "desc" },
    include: { test: { select: { title: true } } },
  });

  return (
    <div className="space-y-4 px-2">
      <h1 className="font-display text-xl font-bold text-ink">Analytics</h1>

      {/* Reading & Listening track raw correct answers over time. */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ListeningChart data={reading} />
        <ListeningChart data={listening} />
      </div>

      {/* Writing & Speaking track awarded band scores. */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ListeningChart data={writing} />
        <ListeningChart data={speaking} />
      </div>

      <div className="card p-5">
        <p className="font-display font-semibold text-ink">Teacher feedback</p>
        {graded.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">Graded writing and speaking tasks will appear here.</p>
        ) : (
          <ul className="mt-3 divide-y divide-canvas">
            {graded.map((g) => (
              <li key={g.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{g.test.title}</p>
                  <p className="text-xs text-ink-muted">{g.skill.toLowerCase()} · band {formatBand(g.bandScore)}</p>
                </div>
                <Link href={`/student/analytics/feedback/${g.id}`} className="text-sm font-semibold text-primary">
                  View comments
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
