"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser, destroySession } from "@/lib/auth";

/** Persist the desired band chosen in the first-login modal. */
export async function setTargetBand(band: number) {
  const session = await requireUser(["STUDENT"]);
  await prisma.user.update({
    where: { id: session.id },
    data: { targetBand: band, onboardedAt: new Date() },
  });
  revalidatePath("/student", "layout");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
