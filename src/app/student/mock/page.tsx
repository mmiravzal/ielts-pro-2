import { FileText } from "lucide-react";
import { Placeholder } from "@/components/ui/Placeholder";

// EXTENSIBILITY POINT: full timed 4-module mock. Model as a MockTest that bundles
// four PracticeTests (one per skill) with a shared timer + combined result.
export default function MockPage() {
  return (
    <Placeholder
      icon={FileText}
      title="Mock Tests"
      description="Full, timed four-module mock exams will be added here."
    />
  );
}
