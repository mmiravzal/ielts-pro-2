"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import type { Skill } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

/** Generate a short human-friendly personal ID, e.g. "IELTS-7GQ2K". */
function newPersonalId() {
  return "IELTS-" + randomBytes(3).toString("hex").toUpperCase();
}

/** Create a student account and assign them to a group. Returns the issued ID. */
export async function createStudent(formData: FormData) {
  const session = await requireUser(["TEACHER", "ADMIN"]);
  const fullName = String(formData.get("fullName") ?? "").trim();
  const groupId = String(formData.get("groupId") ?? "") || null;
  if (!fullName) return;

  const personalId = newPersonalId();
  await prisma.user.create({
    data: { fullName, personalId, role: "STUDENT", groupId, createdById: session.id },
  });
  revalidatePath("/admin/students");
}

export async function createGroup(formData: FormData) {
  const session = await requireUser(["TEACHER", "ADMIN"]);
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await prisma.group.create({ data: { name, teacherId: session.id } });
  revalidatePath("/admin/groups");
}

/** Upload a ready-to-use test asset and assign it to selected groups. */
export async function uploadTest(formData: FormData) {
  const session = await requireUser(["TEACHER", "ADMIN"]);
  const title = String(formData.get("title") ?? "").trim();
  const skill = String(formData.get("skill") ?? "READING") as Skill;
  const htmlContent = String(formData.get("htmlContent") ?? "");
  const promptText = String(formData.get("promptText") ?? "");
  const groupIds = formData.getAll("groupIds").map(String).filter(Boolean);

  // answerKey arrives as JSON text, e.g. {"q1":"B","q2":["true"]}
  let answerKey: unknown = null;
  const rawKey = String(formData.get("answerKey") ?? "").trim();
  if (rawKey) {
    try {
      answerKey = JSON.parse(rawKey);
    } catch {
      throw new Error("Answer key must be valid JSON.");
    }
  }

  await prisma.practiceTest.create({
    data: {
      title,
      skill,
      authorId: session.id,
      htmlContent: htmlContent || null,
      promptText: promptText || null,
      answerKey: answerKey === null ? undefined : (answerKey as object),
      questionCount: answerKey && typeof answerKey === "object" ? Object.keys(answerKey as object).length : null,
      assignments: { create: groupIds.map((groupId) => ({ groupId })) },
    },
  });
  revalidatePath("/admin/content");
}

/**
 * Grade a writing/speaking submission. Awards a band + feedback, then fires the
 * notification loop: a SYSTEM message lands in the student's dashboard inbox.
 */
export async function gradeSubmission(formData: FormData) {
  const session = await requireUser(["TEACHER", "ADMIN"]);
  const submissionId = String(formData.get("submissionId") ?? "");
  const bandScore = Number(formData.get("bandScore"));
  const feedback = String(formData.get("feedback") ?? "").trim();
  if (!submissionId || Number.isNaN(bandScore)) return;

  const submission = await prisma.submission.update({
    where: { id: submissionId },
    data: { bandScore, feedback, status: "GRADED", graderId: session.id, gradedAt: new Date() },
    include: { test: { select: { title: true, skill: true } } },
  });

  await prisma.message.create({
    data: {
      type: "SYSTEM",
      subject: `${submission.test.skill[0] + submission.test.skill.slice(1).toLowerCase()} task graded`,
      body: `"${submission.test.title}" was graded ${bandScore.toFixed(1)}. ${feedback ? "Tap to read your teacher's comments." : ""}`.trim(),
      senderId: session.id,
      recipientId: submission.studentId,
      relatedSubmissionId: submission.id,
    },
  });

  revalidatePath("/admin/grading");
}
