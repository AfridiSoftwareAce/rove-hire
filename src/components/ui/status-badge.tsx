import { cn } from "@/lib/utils";
import type { CandidateStatus } from "@/lib/types";

const statusStyles: Record<CandidateStatus, string> = {
  Applied: "bg-slate-100 text-slate-700 ring-slate-200",
  "Form Submitted": "bg-blue-50 text-blue-700 ring-blue-200",
  "Interview Scheduled": "bg-amber-50 text-amber-700 ring-amber-200",
  "Offer Sent": "bg-purple-50 text-purple-700 ring-purple-200",
  Hired: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-red-50 text-red-700 ring-red-200",
};

type StatusBadgeProps = {
  status: CandidateStatus;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1",
        statusStyles[status],
        className,
      )}
    >
      {status}
    </span>
  );
}