import "server-only";
import type { Skill } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { computeOverallBand } from "@/lib/scoring";
import type { BandSummary, InboxItem, TrendPoint } from "@/types";

/** Latest graded band per module, plus the gated overall. */
export async function getBandSummary(studentId: string): Promise<BandSummary> {
  const graded = await prisma.submission.findMany({
    where: { studentId, bandScore: { not: null } },
    orderBy: { submittedAt: "desc" },
    select: { skill: true, bandScore: true },
  });

  const latest: Partial<Record<Skill, number | null>> = {};
  for (const s of graded) {
    if (latest[s.skill] === undefined) latest[s.skill] = s.bandScore;
  }

  return {
    reading: latest.READING ?? null,
    listening: latest.LISTENING ?? null,
    writing: latest.WRITING ?? null,
    speaking: latest.SPEAKING ?? null,
    overall: computeOverallBand(latest),
  };
}

/** Completed vs. total practice tests assigned to the student's group. */
export async function getCompletion(studentId: string, groupId: string | null) {
  if (!groupId) return { completed: 0, total: 0 };

  const total = await prisma.testAssignment.count({ where: { groupId } });
  const completed = await prisma.submission.count({
    where: { studentId, status: { in: ["AUTO_SCORED", "GRADED"] } },
  });
  return { completed, total };
}

/** A trend line for one skill (raw correct for R/L, band for W/S). */
export async function getSkillTrend(studentId: string, skill: Skill): Promise<TrendPoint[]> {
  const rows = await prisma.submission.findMany({
    where: { studentId, skill, submittedAt: { not: null } },
    orderBy: { submittedAt: "asc" },
    select: { submittedAt: true, correctCount: true, bandScore: true },
  });

  return rows.map((r) => ({
    date: r.submittedAt!.toISOString().slice(0, 10),
    band: skill === "READING" || skill === "LISTENING" ? r.correctCount ?? 0 : r.bandScore ?? 0,
  }));
}

/** Inbox: direct/system messages to the student + announcements to the group. */
export async function getInbox(studentId: string, groupId: string | null): Promise<InboxItem[]> {
  const messages = await prisma.message.findMany({
    where: {
      OR: [{ recipientId: studentId }, groupId ? { groupId } : { id: "__none__" }],
    },
    orderBy: { createdAt: "desc" },
    take: 12,
  });

  return messages.map((m) => ({
    id: m.id,
    subject: m.subject ?? (m.type === "SYSTEM" ? "Task graded" : "Message"),
    body: m.body,
    isSystem: m.type === "SYSTEM",
    read: m.readAt !== null,
    createdAt: m.createdAt.toISOString(),
  }));
}
