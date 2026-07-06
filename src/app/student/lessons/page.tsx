import { BookOpen } from "lucide-react";
import { Placeholder } from "@/components/ui/Placeholder";

// EXTENSIBILITY POINT: video + structured-text lessons, group-scoped like tests.
// Reuse the PracticeTest/TestAssignment pattern (add a Lesson model + LessonAssignment).
export default function LessonsPage() {
  return (
    <Placeholder
      icon={BookOpen}
      title="Lessons"
      description="Video and structured-text lessons will live here, assigned per group by your teacher."
    />
  );
}
