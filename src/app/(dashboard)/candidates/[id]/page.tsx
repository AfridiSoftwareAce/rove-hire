import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { CandidateActionsPanel } from "./candidate-actions-panel";
import {
  ArrowLeft,
  CalendarDays,
  Download,
  FileText,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import type { CandidateStatus } from "@/lib/types";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type CandidateProfilePageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Candidate = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  current_location: string | null;
  current_position: string | null;
  notice_period: string | null;
  salary_expectation: string | null;
  linkedin_url: string | null;
  resume_filename: string;
  status: CandidateStatus;
  rejection_reason: string | null;
  created_at: string;
  last_activity_at: string;
  job_openings:
    | {
        title: string;
        status: "Open" | "Closed";
      }
    | {
        title: string;
        status: "Open" | "Closed";
      }[]
    | null;
};

type CandidateEvent = {
  id: string;
  title: string;
  description: string | null;
  event_type: string;
  created_at: string;
};

type Interview = {
  id: string;
  scheduled_at: string;
  interview_type: "Screening" | "Technical";
  interviewer_name: string;
  notes: string | null;
  status: "Scheduled" | "Completed";
  recommendation: "Hire" | "No Hire" | "Maybe" | null;
  feedback_note: string | null;
  completed_at: string | null;
};

type GeneratedDocument = {
  id: string;
  document_type: "Offer Letter" | "NDA";
  filename: string;
  generated_at: string;
  role_title: string | null;
  salary_currency: string | null;
  salary_amount: number | null;
  start_date: string | null;
  reporting_manager_name: string | null;
  work_location: string | null;
};

function getJob(candidate: Candidate) {
  if (Array.isArray(candidate.job_openings)) {
    return candidate.job_openings[0] ?? null;
  }

  return candidate.job_openings;
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
}) {
  return (
    <div className="rounded-2xl border border-black/10 bg-[#fbfaf8] p-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-black/40">
        {icon}
        {label}
      </div>
      <p className="text-sm font-medium text-black/75">{value || "Not provided"}</p>
    </div>
  );
}

export default async function CandidateProfilePage({
  params,
}: CandidateProfilePageProps) {
  const { id } = await params;

  const [
    candidateResult,
    eventsResult,
    interviewsResult,
    documentsResult,
  ] = await Promise.all([
    supabaseAdmin
      .from("candidates")
      .select(
        `
          id,
          name,
          email,
          phone,
          current_location,
          current_position,
          notice_period,
          salary_expectation,
          linkedin_url,
          resume_filename,
          status,
          rejection_reason,
          created_at,
          last_activity_at,
          job_openings(title, status)
        `,
      )
      .eq("id", id)
      .single(),
    supabaseAdmin
      .from("candidate_events")
      .select("id, title, description, event_type, created_at")
      .eq("candidate_id", id)
      .order("created_at", { ascending: false }),
    supabaseAdmin
      .from("interviews")
      .select(
        "id, scheduled_at, interview_type, interviewer_name, notes, status, recommendation, feedback_note, completed_at",
      )
      .eq("candidate_id", id)
      .order("scheduled_at", { ascending: false }),
    supabaseAdmin
      .from("generated_documents")
      .select(
        "id, document_type, filename, generated_at, role_title, salary_currency, salary_amount, start_date, reporting_manager_name, work_location",
      )
      .eq("candidate_id", id)
      .order("generated_at", { ascending: false }),
  ]);

  if (candidateResult.error || !candidateResult.data) {
    notFound();
  }

  if (eventsResult.error) {
    throw new Error(eventsResult.error.message);
  }

  if (interviewsResult.error) {
    throw new Error(interviewsResult.error.message);
  }

  if (documentsResult.error) {
    throw new Error(documentsResult.error.message);
  }

  const candidate = candidateResult.data as Candidate;
  const events = (eventsResult.data ?? []) as CandidateEvent[];
  const interviews = (interviewsResult.data ?? []) as Interview[];
  const documents = (documentsResult.data ?? []) as GeneratedDocument[];
  const job = getJob(candidate);

  return (
    <div className="space-y-8">
      <Link
        href="/candidates"
        className="inline-flex items-center gap-2 text-sm font-medium text-black/55 transition hover:text-black"
      >
        <ArrowLeft size={16} />
        Back to candidates
      </Link>

      <header className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <StatusBadge status={candidate.status} />
              <span className="rounded-full bg-[#f1ebe4] px-3 py-1 text-xs font-semibold text-[#9b6a3d] ring-1 ring-[#dfc8af]">
                {job?.title ?? "Unassigned role"}
              </span>
            </div>

            <h1 className="text-5xl font-semibold tracking-[-0.06em]">
              {candidate.name}
            </h1>
            <p className="mt-3 text-sm text-black/50">{candidate.email}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`/api/files/resume/${candidate.id}`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-4 text-sm font-semibold text-white transition hover:bg-black"
            >
              <Download size={17} />
              Resume
            </a>

            {candidate.status === "Interview Scheduled" ||
            candidate.status === "Offer Sent" ||
            candidate.status === "Hired" ? (
              <button className="inline-flex h-11 items-center justify-center rounded-2xl border border-black/10 bg-white px-4 text-sm font-semibold text-black/70">
                Generate Offer Documents
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <main className="space-y-6">
          <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
            <h2 className="text-xl font-semibold tracking-[-0.03em]">
              Candidate information
            </h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <InfoItem
                icon={<Mail size={14} />}
                label="Email"
                value={candidate.email}
              />
              <InfoItem
                icon={<Phone size={14} />}
                label="Phone"
                value={candidate.phone}
              />
              <InfoItem
                icon={<MapPin size={14} />}
                label="Location"
                value={candidate.current_location}
              />
              <InfoItem
                icon={<UserRound size={14} />}
                label="Current role"
                value={candidate.current_position}
              />
              <InfoItem
                icon={<CalendarDays size={14} />}
                label="Notice period"
                value={candidate.notice_period}
              />
              <InfoItem
                icon={<FileText size={14} />}
                label="Salary expectation"
                value={candidate.salary_expectation}
              />
            </div>

            {candidate.linkedin_url ? (
              <a
                href={candidate.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex text-sm font-semibold text-[#9b6a3d] hover:text-[#201b16]"
              >
                View LinkedIn profile
              </a>
            ) : null}

            {candidate.rejection_reason ? (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <strong>Rejection reason:</strong> {candidate.rejection_reason}
              </div>
            ) : null}
          </section>

          <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
            <h2 className="text-xl font-semibold tracking-[-0.03em]">
              Interviews
            </h2>

            {interviews.length === 0 ? (
              <p className="mt-5 rounded-2xl bg-[#fbfaf8] p-4 text-sm text-black/50">
                No interviews scheduled yet.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {interviews.map((interview) => (
                  <article
                    key={interview.id}
                    className="rounded-2xl border border-black/10 bg-[#fbfaf8] p-4"
                  >
                    <div className="flex flex-col justify-between gap-3 md:flex-row">
                      <div>
                        <p className="font-semibold">
                          {interview.interview_type} interview
                        </p>
                        <p className="mt-1 text-sm text-black/50">
                          {format(new Date(interview.scheduled_at), "PPP p")} ·{" "}
                          {interview.interviewer_name}
                        </p>
                      </div>

                      <span className="h-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-black/60 ring-1 ring-black/10">
                        {interview.status}
                      </span>
                    </div>

                    {interview.notes ? (
                      <p className="mt-4 text-sm leading-6 text-black/60">
                        {interview.notes}
                      </p>
                    ) : null}

                    {interview.feedback_note ? (
                      <div className="mt-4 rounded-2xl bg-white p-4 text-sm ring-1 ring-black/10">
                        <p className="font-semibold">
                          Recommendation: {interview.recommendation}
                        </p>
                        <p className="mt-2 leading-6 text-black/60">
                          {interview.feedback_note}
                        </p>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
            <h2 className="text-xl font-semibold tracking-[-0.03em]">
              Generated documents
            </h2>

            {documents.length === 0 ? (
              <p className="mt-5 rounded-2xl bg-[#fbfaf8] p-4 text-sm text-black/50">
                No offer documents generated yet.
              </p>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {documents.map((document) => (
                  <a
                    key={document.id}
                    href={`/api/files/document/${document.id}`}
                    className="rounded-2xl border border-black/10 bg-[#fbfaf8] p-4 transition hover:bg-white hover:shadow-sm"
                  >
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1ebe4] text-[#9b6a3d]">
                      <FileText size={18} />
                    </div>
                    <p className="font-semibold">{document.document_type}</p>
                    <p className="mt-1 text-sm text-black/45">
                      {document.filename}
                    </p>
                    <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#9b6a3d]">
                      <Download size={16} />
                      Download PDF
                    </p>
                  </a>
                ))}
              </div>
            )}
          </section>
        </main>

        <aside className="space-y-6">
          <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
            <h2 className="text-xl font-semibold tracking-[-0.03em]">
              Timeline
            </h2>

            {events.length === 0 ? (
              <p className="mt-5 text-sm text-black/50">No events yet.</p>
            ) : (
              <div className="mt-5 space-y-4">
                {events.map((event) => (
                  <div key={event.id} className="relative pl-6">
                    <div className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-[#9b6a3d]" />
                    <p className="font-semibold">{event.title}</p>
                    {event.description ? (
                      <p className="mt-1 text-sm leading-6 text-black/55">
                        {event.description}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-black/35">
                      {format(new Date(event.created_at), "PPP p")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

         <CandidateActionsPanel
  candidateId={candidate.id}
  status={candidate.status}
  pendingInterviews={interviews
    .filter((interview) => interview.status === "Scheduled")
    .map((interview) => ({
      id: interview.id,
      interview_type: interview.interview_type,
      interviewer_name: interview.interviewer_name,
    }))}
  hasDocuments={documents.length > 0}
/>
        </aside>
      </div>
    </div>
  );
}