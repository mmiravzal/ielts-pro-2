import { BarChart3 } from "lucide-react";
import { Placeholder } from "@/components/ui/Placeholder";

// EXTENSIBILITY POINT: teacher-facing analytics read the SAME submission data as
// the student view (src/lib/dashboard.ts), aggregated per group/student.
// Reuse getSkillTrend + ListeningChart with a student/group selector here.
export default function AdminAnalytics() {
  return (
    <Placeholder
      icon={BarChart3}
      title="Analytics"
      description="Per-group and per-student performance, drawn from the same submission data students see."
    />
  );
}
