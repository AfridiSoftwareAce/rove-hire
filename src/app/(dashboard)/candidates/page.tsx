import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Plus, Search } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import type { CandidateStatus } from "@/lib/types";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const statuses: Array<CandidateStatus | "All"> = [
  "All",
  "Applied",
  "Form Submitted",
  "Interview Scheduled",
  "Offer Sent",
  "Hired",
  "Rejected",
];

type CandidateRecord = {
  id: string;
  name: string;
  email: string;
  status: CandidateStatus;
  last_activity_at: string;
  job_openings:
    | {
        title: string;
      }
    | Array<{
        title: string;
      }>
    | null;
};

type CandidatesPageProps = {
  searchParams: Promise<{
    q?: string;
    status?: CandidateStatus | "All";
  }>;
};

function getJobTitle(candidate: CandidateRecord) {
  if (Array.isArray(candidate.job_openings)) {
    return candidate.job_openings[0]?.title ?? "Unassigned role";
  }

  return candidate.job_openings?.title ?? "Unassigned role";
}

export default async function CandidatesPage({
  searchParams,
}: CandidatesPageProps) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const selectedStatus = params.status ?? "All";

  let query = supabaseAdmin
    .from("candidates")
    .select(
      "id, name, email, status, last_activity_at, job_openings(title)",
    )
    .order("last_activity_at", { ascending: false });

  if (selectedStatus !== "All") {
    query = query.eq("status", selectedStatus);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const candidates = ((data ?? []) as CandidateRecord[]).filter((candidate) => {
    if (!search) {
      return true;
    }

    const lowerSearch = search.toLowerCase();
    const jobTitle = getJobTitle(candidate).toLowerCase();

    return (
      candidate.name.toLowerCase().includes(lowerSearch) ||
      candidate.email.toLowerCase().includes(lowerSearch) ||
      jobTitle.includes(lowerSearch)
    );
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-5 rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5 md:flex-row md:items-end">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#9b6a3d]">
            Pipeline dashboard
          </p>
          <h1 className="text-4xl font-semibold tracking-[-0.05em]">
            Candidates
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-black/55">
            Track every applicant from resume upload through interviews, offer
            documents, and final hiring decision.
          </p>
        </div>

        <Link
          href="/candidates/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-4 text-sm font-semibold text-white transition hover:bg-black"
        >
          <Plus size={17} />
          Add Candidate
        </Link>
      </header>

      <section className="rounded-[2rem] border border-black/10 bg-white p-4 shadow-sm shadow-black/5">
        <form className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
          <label className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
            />
            <input
              name="q"
              defaultValue={search}
              placeholder="Search by name, email, or role"
              className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] pl-11 pr-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
            />
          </label>

          <select
            name="status"
            defaultValue={selectedStatus}
            className="h-12 rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <button className="h-12 rounded-2xl bg-[#201b16] px-5 text-sm font-semibold text-white transition hover:bg-black">
            Apply
          </button>
        </form>
      </section>

      <section className="overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-sm shadow-black/5">
        <div className="grid grid-cols-[1.2fr_1fr_180px_180px] border-b border-black/10 bg-[#fbfaf8] px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-black/45">
          <div>Candidate</div>
          <div>Role</div>
          <div>Status</div>
          <div>Last activity</div>
        </div>

        {candidates.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <h2 className="text-lg font-semibold">No candidates found</h2>
            <p className="mt-2 text-sm text-black/50">
              Seed sample data or add your first candidate to start the hiring
              pipeline.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-black/10">
            {candidates.map((candidate) => (
              <Link
                key={candidate.id}
                href={`/candidates/${candidate.id}`}
                className="grid grid-cols-[1.2fr_1fr_180px_180px] items-center px-5 py-4 transition hover:bg-[#fbfaf8]"
              >
                <div>
                  <p className="font-semibold">{candidate.name}</p>
                  <p className="mt-1 text-sm text-black/45">
                    {candidate.email}
                  </p>
                </div>

                <div className="text-sm text-black/70">
                  {getJobTitle(candidate)}
                </div>

                <div>
                  <StatusBadge status={candidate.status} />
                </div>

                <div className="text-sm text-black/45">
                  {formatDistanceToNow(new Date(candidate.last_activity_at), {
                    addSuffix: true,
                  })}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}