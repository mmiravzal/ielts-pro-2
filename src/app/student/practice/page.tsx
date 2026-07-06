import Link from "next/link";
import { Headphones, BookOpen, Mic, PenLine } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Skill } from "@prisma/client";

const CARDS: { skill: Skill; label: string; meta: string; icon: typeof Headphones; tint: string; color: string }[] = [
  { skill: "LISTENING", label: "Listening", meta: "30 mins | 40 questions", icon: Headphones, tint: "bg-green-100", color: "text-green-600" },
  { skill: "READING", label: "Reading", meta: "60 mins | 40 questions", icon: BookOpen, tint: "bg-blue-100", color: "text-blue-600" },
  { skill: "SPEAKING", label: "Speaking", meta: "11–14 mins | 3 Parts", icon: Mic, tint: "bg-yellow-100", color: "text-yellow-600" },
  { skill: "WRITING", label: "Writing", meta: "60 mins | 2 Tasks", icon: PenLine, tint: "bg-red-100", color: "text-red-600" },
];

export default async function PracticePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  // Only tests assigned to the student's group are visible.
  const counts = user.groupId
    ? await prisma.practiceTest.groupBy({
        by: ["skill"],
        where: { assignments: { some: { groupId: user.groupId } } },
        _count: true,
      })
    : [];
  const countBySkill = Object.fromEntries(counts.map((c) => [c.skill, c._count]));

  return (
    <div className="px-2">
      <div className="grid gap-5 sm:grid-cols-2">
        {CARDS.map(({ skill, label, meta, icon: Icon, tint, color }) => (
          <Link
            key={skill}
            href={`/student/practice/${skill.toLowerCase()}`}
            className="card flex flex-col items-center justify-center gap-2 p-10 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className={`grid h-12 w-12 place-items-center rounded-full ${tint} ${color}`}>
              <Icon size={22} />
            </div>
            <p className="font-display font-semibold text-ink">{label}</p>
            <p className="text-xs text-ink-muted">{meta}</p>
            <p className="text-[11px] text-primary">{countBySkill[skill] ?? 0} available</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
