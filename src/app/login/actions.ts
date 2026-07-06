"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export type LoginState = { error?: string };

/** Student login: Full Name + Personal ID (issued by a teacher). */
export async function studentLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const personalId = String(formData.get("personalId") ?? "").trim();

  if (!fullName || !personalId) return { error: "Enter your full name and personal ID." };

  const user = await prisma.user.findUnique({ where: { personalId } });
  if (!user || user.role !== "STUDENT" || user.fullName.toLowerCase() !== fullName.toLowerCase()) {
    return { error: "We couldn't match that name and ID. Check with your teacher." };
  }

  await createSession({ id: user.id, role: user.role, fullName: user.fullName });
  redirect("/student/dashboard");
}

/** Staff login: email + password. */
export async function adminLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Enter your email and password." };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash || (user.role !== "TEACHER" && user.role !== "ADMIN")) {
    return { error: "Invalid credentials." };
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { error: "Invalid credentials." };

  await createSession({ id: user.id, role: user.role, fullName: user.fullName });
  redirect("/admin/dashboard");
}
