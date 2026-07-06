import { getCurrentUser } from "@/lib/auth";
import { getBandSummary, getCompletion, getSkillTrend, getInbox } from "@/lib/dashboard";
import { WelcomeCard } from "@/components/student/WelcomeCard";
import { Inbox } from "@/components/student/Inbox";
import { ListeningChart } from "@/components/student/ListeningChart";
import { CompletionPie } from "@/components/student/CompletionPie";

export default async function StudentDashboard() {
  const user = await getCurrentUser();
  if (!user) return null;

  const groupId = user.groupId;
  const [bands, completion, listening, inbox] = await Promise.all([
    getBandSummary(user.id),
    getCompletion(user.id, groupId),
    getSkillTrend(user.id, "LISTENING"),
    getInbox(user.id, groupId),
  ]);

  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", weekday: "long" });

  return (
    <div className="space-y-4 px-2">
      {/* Top row: welcome + inbox */}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <WelcomeCard name={user.fullName.split(" ")[0]} date={today} bands={bands} />
        <Inbox items={inbox} />
      </div>

      {/* Bottom row: listening trend + completion + motivation */}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr_1fr]">
        <ListeningChart data={listening} />
        <CompletionPie completed={completion.completed} total={completion.total} />
        <div className="card grid place-items-center bg-primary p-6 text-center">
          <div>
            <p className="font-display text-lg font-semibold text-white">Motivation</p>
            {user.targetBand ? (
              <p className="mt-2 text-sm text-white/80">Target band {user.targetBand.toFixed(1)} — keep going.</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
