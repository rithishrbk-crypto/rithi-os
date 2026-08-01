import { Terminal } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function DeveloperHubPage() {
  return (
    <ComingSoon
      icon={Terminal}
      title="Developer Hub"
      description="API keys, GitHub & deployment status, environment variables, and useful links — arriving in Phase 5."
      phase="Phase 5"
    />
  );
}
