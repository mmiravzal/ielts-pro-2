import type { Skill } from "@prisma/client";

/**
 * Pure scoring + gating helpers. No DB access here so they're trivial to test.
 */

export type ModuleResult = {
  skill: Skill;
  bandScore: number | null;
  gradedAt?: Date | null;
};

/** Round a raw average to the nearest 0.5, the IELTS way. */
export function roundToHalfBand(value: number): number {
  return Math.round(value * 2) / 2;
}

/**
 * Convert a Reading/Listening raw score (correct out of 40) to an
 * approximate band. Swap this table for the official conversion used by
 * whichever test set the teacher uploads — it lives in one place on purpose.
 */
export function rawToBand(correct: number, total = 40): number {
  const scaled = total === 40 ? correct : Math.round((correct / total) * 40);
  if (scaled >= 39) return 9.0;
  if (scaled >= 37) return 8.5;
  if (scaled >= 35) return 8.0;
  if (scaled >= 33) return 7.5;
  if (scaled >= 30) return 7.0;
  if (scaled >= 27) return 6.5;
  if (scaled >= 23) return 6.0;
  if (scaled >= 19) return 5.5;
  if (scaled >= 15) return 5.0;
  if (scaled >= 13) return 4.5;
  if (scaled >= 10) return 4.0;
  if (scaled >= 6) return 3.5;
  return 3.0;
}

/**
 * The dashboard shows NO overall band until the student has completed at least
 * one Reading AND one Listening attempt. `latestByModule` should hold the most
 * recent graded band per skill (null if none yet).
 */
export function computeOverallBand(latestByModule: Partial<Record<Skill, number | null>>): number | null {
  const reading = latestByModule.READING ?? null;
  const listening = latestByModule.LISTENING ?? null;

  // Gate: Reading + Listening are both required.
  if (reading === null || listening === null) return null;

  const present = (["READING", "LISTENING", "WRITING", "SPEAKING"] as Skill[])
    .map((s) => latestByModule[s])
    .filter((b): b is number => typeof b === "number");

  const avg = present.reduce((sum, b) => sum + b, 0) / present.length;
  return roundToHalfBand(avg);
}

/** Turn a chronological list of attempts into a line-chart series. */
export function toTrendSeries(results: Array<{ date: Date; band: number }>) {
  return results
    .slice()
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((r) => ({ date: r.date.toISOString().slice(0, 10), band: r.band }));
}
