import Link from "next/link";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";

import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type InterviewRow = {
  id: string;
  scheduled_at: string;
  interview_type: "Screening" | "Technical";
  interviewer_name: string;
  status: "Scheduled" | "Completed";
  recommendation: "Hire" | "No Hire" | "Maybe" | null;
  candidates:
    | {
        id: string;
        name: string;
        email: string;
      }
    | {
        id: string;
        name: string;
        email: string;
      }[]
    | null;
};

function getCandidate(interview: InterviewRow) {
  if (Array.isArray(interview.candidates)) {
    return interview.candidates[0] ?? null;
  }

  return interview.candidates;
}

export default async function InterviewsPage() {
  const { data, error } = await supabaseAdmin
    .from("interviews")
    .select(
      "id, scheduled_at, interview_type, interviewer_name, status, recommendation, candidates(id, name, email)",
    )
    .order("scheduled_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const interviews = (data ?? []) as InterviewRow[];

  return (
    <div className="space-y-8">
      <header className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#9b6a3d]">
          Interview calendar
        </p>
        <h1 className="text-4xl font-semibold tracking-[-0.05em]">
          Interviews
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-black/55">
          Review scheduled and completed interviews across the candidate
          pipeline, sorted by date.
        </p>
      </header>

      <section className="overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-sm shadow-black/5">
        <div className="grid grid-cols-[190px_1fr_180px_160px] border-b border-black/10 bg-[#fbfaf8] px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-black/45">
          <div>Date</div>
          <div>Candidate</div>
          <div>Interviewer</div>
          <div>Status</div>
        </div>

        {interviews.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarDays className="mx-auto mb-4 text-black/25" size={36} />
            <h2 className="text-lg font-semibold">No interviews yet</h2>
            <p className="mt-2 text-sm text-black/50">
              Schedule an interview from a candidate profile.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-black/10">
            {interviews.map((interview) => {
              const candidate = getCandidate(interview);

              return (
                <Link
                  key={interview.id}
                  href={candidate ? `/candidates/${candidate.id}` : "/candidates"}
                  className="grid grid-cols-[190px_1fr_180px_160px] items-center px-5 py-4 transition hover:bg-[#fbfaf8]"
                >
                  <div>
                    <p className="font-semibold">
                      {format(new Date(interview.scheduled_at), "MMM d")}
                    </p>
                    <p className="mt-1 text-sm text-black/45">
                      {format(new Date(interview.scheduled_at), "p")}
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold">
                      {candidate?.name ?? "Unknown candidate"}
                    </p>
                    <p className="mt-1 text-sm text-black/45">
                      {interview.interview_type} · {candidate?.email}
                    </p>
                  </div>

                  <div className="text-sm text-black/65">
                    {interview.interviewer_name}
                  </div>

                  <div>
                    <span className="rounded-full bg-[#fbfaf8] px-3 py-1 text-xs font-semibold text-black/60 ring-1 ring-black/10">
                      {interview.status}
                      {interview.recommendation
                        ? ` · ${interview.recommendation}`
                        : ""}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}