import type { Skill } from "@prisma/client";

/** Shape passed to the dashboard band grid. */
export type BandSummary = {
  reading: number | null;
  listening: number | null;
  writing: number | null;
  speaking: number | null;
  overall: number | null;
};

/** A single inbox item as rendered on the dashboard. */
export type InboxItem = {
  id: string;
  subject: string;
  body: string;
  isSystem: boolean;
  read: boolean;
  createdAt: string;
};

/** One point on an analytics trend line. */
export type TrendPoint = {
  date: string;
  band: number;
};

/** A practice card on the Practice tab. */
export type PracticeCard = {
  id: string;
  skill: Skill;
  title: string;
  durationMins: number | null;
  questionCount: number | null;
  completed: boolean;
};
