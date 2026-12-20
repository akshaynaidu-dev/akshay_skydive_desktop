import { ShieldAlert, Check, X, OctagonX } from "lucide-react";
import type { PendingApproval } from "../core/types";

interface ApprovalReviewCardProps {
  approval: PendingApproval;
  onApprove: () => void;
  onDeny: () => void;
  onStop: () => void;
}

export function ApprovalReviewCard({
  approval,
  onApprove,
  onDeny,
  onStop,
}: ApprovalReviewCardProps) {
  return (
    <section
      aria-label="Approval required"
      data-testid="approval-review-card"
      className="w-full max-w-2xl rounded-xl border border-[#F59E0B]/40 bg-[#101726] p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F59E0B]">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Confirmation required</span>
            <span aria-hidden="true" className="text-[#94A3B8]">·</span>
            <span className="font-mono text-[#94A3B8]">{approval.matchedRule}</span>
          </div>
          <h3 className="mt-2 text-base font-semibold text-[#F1F5F9]">
            {approval.actionSummary}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
            {approval.riskReason}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/[0.08] pt-4">
        <button
          type="button"
          onClick={onApprove}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#06B6D4] px-4 py-2 text-sm font-medium text-[#05080F] transition-colors hover:bg-[#22D3EE]"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          Approve action
        </button>
        <button
          type="button"
          onClick={onDeny}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/[0.12] bg-[#161F33] px-4 py-2 text-sm font-medium text-[#F1F5F9] transition-colors hover:bg-[#1E293B]"
        >
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
          Deny
        </button>
        <button
          type="button"
          onClick={onStop}
          className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2 text-sm font-medium text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20"
        >
          <OctagonX className="h-4 w-4 shrink-0" aria-hidden="true" />
          Stop
        </button>
      </div>
    </section>
  );
}
