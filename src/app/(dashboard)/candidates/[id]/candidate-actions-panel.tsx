"use client";

import { useActionState } from "react";
import { CalendarPlus, Check, FileText, ThumbsUp, XCircle } from "lucide-react";

import type { CandidateStatus } from "@/lib/types";
import {
  completeInterviewAction,
  generateDocumentsAction,
  markHiredAction,
  rejectCandidateAction,
  scheduleInterviewAction,
  type ActionState,
} from "./actions";

type PendingInterview = {
  id: string;
  interview_type: "Screening" | "Technical";
  interviewer_name: string;
};

type CandidateActionsPanelProps = {
  candidateId: string;
  status: CandidateStatus;
  pendingInterviews: PendingInterview[];
  hasDocuments: boolean;
};

const initialState: ActionState = {};

function Message({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {state.error}
      </div>
    );
  }

  if (state.success) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
        {state.success}
      </div>
    );
  }

  return null;
}

export function CandidateActionsPanel({
  candidateId,
  status,
  pendingInterviews,
  hasDocuments,
}: CandidateActionsPanelProps) {
  const [scheduleState, scheduleAction, schedulePending] = useActionState(
    scheduleInterviewAction,
    initialState,
  );
  const [feedbackState, feedbackAction, feedbackPending] = useActionState(
    completeInterviewAction,
    initialState,
  );
  const [documentsState, documentsAction, documentsPending] = useActionState(
    generateDocumentsAction,
    initialState,
  );
  const [hiredState, hiredAction, hiredPending] = useActionState(
    markHiredAction,
    initialState,
  );
  const [rejectState, rejectAction, rejectPending] = useActionState(
    rejectCandidateAction,
    initialState,
  );

  const isTerminal = status === "Hired" || status === "Rejected";
  const canGenerateDocuments =
    status === "Interview Scheduled" || status === "Offer Sent" || status === "Hired";

  return (
    <div className="space-y-5">
      {!isTerminal ? (
        <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
          <h2 className="text-xl font-semibold tracking-[-0.03em]">
            Schedule interview
          </h2>

          <form action={scheduleAction} className="mt-5 space-y-4">
            <input type="hidden" name="candidateId" value={candidateId} />

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name="date"
                type="date"
                className="h-11 rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
              />
              <input
                name="time"
                type="time"
                className="h-11 rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
              />
            </div>

            <select
              name="interviewType"
              defaultValue="Screening"
              className="h-11 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            >
              <option value="Screening">Screening</option>
              <option value="Technical">Technical</option>
            </select>

            <input
              name="interviewerName"
              placeholder="Interviewer name"
              className="h-11 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            />

            <textarea
              name="notes"
              rows={3}
              placeholder="Optional notes"
              className="w-full resize-none rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 py-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            />

            <Message state={scheduleState} />

            <button
              disabled={schedulePending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-4 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
            >
              <CalendarPlus size={16} />
              {schedulePending ? "Scheduling..." : "Schedule interview"}
            </button>
          </form>
        </section>
      ) : null}

      {pendingInterviews.length > 0 && !isTerminal ? (
        <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
          <h2 className="text-xl font-semibold tracking-[-0.03em]">
            Record feedback
          </h2>

          <form action={feedbackAction} className="mt-5 space-y-4">
            <input type="hidden" name="candidateId" value={candidateId} />

            <select
              name="interviewId"
              className="h-11 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            >
              {pendingInterviews.map((interview) => (
                <option key={interview.id} value={interview.id}>
                  {interview.interview_type} with {interview.interviewer_name}
                </option>
              ))}
            </select>

            <select
              name="recommendation"
              defaultValue="Hire"
              className="h-11 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            >
              <option value="Hire">Hire</option>
              <option value="No Hire">No Hire</option>
              <option value="Maybe">Maybe</option>
            </select>

            <textarea
              name="feedbackNote"
              rows={4}
              placeholder="Short feedback note"
              className="w-full resize-none rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 py-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            />

            <Message state={feedbackState} />

            <button
              disabled={feedbackPending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-4 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
            >
              <Check size={16} />
              {feedbackPending ? "Saving..." : "Mark completed"}
            </button>
          </form>
        </section>
      ) : null}

      {canGenerateDocuments && !isTerminal ? (
        <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
          <h2 className="text-xl font-semibold tracking-[-0.03em]">
            Generate offer documents
          </h2>

          <form action={documentsAction} className="mt-5 space-y-4">
            <input type="hidden" name="candidateId" value={candidateId} />

            <input
              name="roleTitle"
              placeholder="Role title"
              className="h-11 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            />

            <div className="grid grid-cols-[110px_1fr] gap-3">
              <input
                name="salaryCurrency"
                placeholder="USD"
                maxLength={3}
                className="h-11 rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm uppercase outline-none focus:ring-4 focus:ring-black/5"
              />
              <input
                name="salaryAmount"
                type="number"
                placeholder="120000"
                className="h-11 rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
              />
            </div>

            <input
              name="startDate"
              type="date"
              className="h-11 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            />

            <input
              name="reportingManagerName"
              placeholder="Reporting manager"
              className="h-11 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            />

            <input
              name="workLocation"
              placeholder="Location"
              className="h-11 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            />

            <Message state={documentsState} />

            <button
              disabled={documentsPending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-4 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
            >
              <FileText size={16} />
              {documentsPending ? "Generating..." : "Generate PDFs"}
            </button>
          </form>
        </section>
      ) : null}

      {!isTerminal ? (
        <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
          <h2 className="text-xl font-semibold tracking-[-0.03em]">
            Final decision
          </h2>

          <form action={hiredAction} className="mt-5">
            <input type="hidden" name="candidateId" value={candidateId} />
            <Message state={hiredState} />
            <button
              disabled={hiredPending || !hasDocuments}
              className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ThumbsUp size={16} />
              {hiredPending ? "Updating..." : "Mark as hired"}
            </button>
            {!hasDocuments ? (
              <p className="mt-2 text-xs text-black/45">
                Hiring is enabled only after offer documents are generated.
              </p>
            ) : null}
          </form>

          <form action={rejectAction} className="mt-5 space-y-3 border-t border-black/10 pt-5">
            <input type="hidden" name="candidateId" value={candidateId} />
            <textarea
              name="reason"
              rows={3}
              placeholder="Reason for rejection"
              className="w-full resize-none rounded-2xl border border-black/10 bg-[#fbfaf8] px-3 py-3 text-sm outline-none focus:ring-4 focus:ring-black/5"
            />

            <Message state={rejectState} />

            <button
              disabled={rejectPending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-red-700 px-4 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
            >
              <XCircle size={16} />
              {rejectPending ? "Rejecting..." : "Reject candidate"}
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}