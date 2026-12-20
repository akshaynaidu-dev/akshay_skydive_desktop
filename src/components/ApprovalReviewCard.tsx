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
      className="w-full max-w-2xl rounded-xl border border-[var(--status-warn)]/45 bg-[var(--bg-surface)] p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--status-warn)]">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Confirmation required</span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
            <span className="font-mono text-[var(--ink-muted)]">{approval.matchedRule}</span>
          </div>
          <h3 className="mt-2 text-base font-semibold text-[var(--ink-primary)]">
            {approval.actionSummary}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
            {approval.riskReason}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-line)] pt-4">
        <button
          type="button"
          onClick={onApprove}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-bright)]"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          Approve action
        </button>
        <button
          type="button"
          onClick={onDeny}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)]"
        >
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
          Deny
        </button>
        <button
          type="button"
          onClick={onStop}
          className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--status-stop)]/40 bg-[var(--status-stop)]/10 px-3.5 py-2 text-sm font-medium text-[var(--status-stop-ink)] transition-colors hover:bg-[var(--status-stop)]/20"
        >
          <OctagonX className="h-4 w-4 shrink-0" aria-hidden="true" />
          Stop
        </button>
      </div>
    </section>
  );
}
