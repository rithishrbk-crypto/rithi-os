import { Sparkles } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function AiAssistantPage() {
  return (
    <ComingSoon
      icon={Sparkles}
      title="AI Assistant"
      description="A ChatGPT-style workspace with a pluggable provider backend, conversation history, and a prompt library — arriving in Phase 5."
      phase="Phase 5"
    />
  );
}
