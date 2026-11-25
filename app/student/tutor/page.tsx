import { AppShell } from "@/components/layout/AppShell";
import { SharedAITutor } from "@/components/ai/SharedAITutor";

export default function Page() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <span className="text-xs uppercase font-semibold tracking-widest text-[#7C887E]">
            DOCUMENT-GROUNDED INTELLIGENCE
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#17382C] tracking-tight">
            AI Study Partner
          </h1>
          <p className="text-sm text-[#616D63] mt-1">
            Grounded strictly in your uploaded course materials, with source citations and mode-adaptive explanations.
          </p>
        </div>
        <SharedAITutor />
      </div>
    </AppShell>
  );
}
