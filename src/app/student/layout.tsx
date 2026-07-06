import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { StudentSidebar } from "@/components/student/StudentSidebar";
import { TopBar } from "@/components/student/TopBar";
import { TargetScoreModal } from "@/components/student/TargetScoreModal";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") redirect("/login");

  return (
    <div className="flex min-h-screen">
      <StudentSidebar />

      <div className="flex flex-1 flex-col pr-6">
        <TopBar name={user.fullName} subtitle={user.group?.name ?? "ielts-introduction"} />
        <main className="flex-1 pb-8">{children}</main>
      </div>

      {/* Blocks the app until a target band is chosen. */}
      <TargetScoreModal targetBand={user.targetBand} />
    </div>
  );
}
