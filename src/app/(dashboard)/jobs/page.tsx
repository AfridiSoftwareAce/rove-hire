import { BriefcaseBusiness, Lock } from "lucide-react";

import { supabaseAdmin } from "@/lib/supabase/server";
import { CreateJobForm } from "./create-job-form";

export const dynamic = "force-dynamic";

type JobOpening = {
  id: string;
  title: string;
  description: string;
  required_skills: string[];
  status: "Open" | "Closed";
  created_at: string;
  candidates: { count: number }[];
};

export default async function JobsPage() {
  const { data, error } = await supabaseAdmin
    .from("job_openings")
    .select("id, title, description, required_skills, status, created_at, candidates(count)")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const jobs = (data ?? []) as JobOpening[];

  return (
    <div className="space-y-8">
      <header className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#9b6a3d]">
          Hiring plan
        </p>
        <h1 className="text-4xl font-semibold tracking-[-0.05em]">
          Job openings
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-black/55">
          Create roles, define required skills, and control whether new
          candidates can be associated with each opening.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <section className="space-y-4">
          {jobs.length === 0 ? (
            <div className="rounded-[2rem] border border-black/10 bg-white p-12 text-center shadow-sm shadow-black/5">
              <h2 className="text-lg font-semibold">No job openings yet</h2>
              <p className="mt-2 text-sm text-black/50">
                Create your first opening to start adding candidates.
              </p>
            </div>
          ) : (
            jobs.map((job) => {
              const candidateCount = job.candidates?.[0]?.count ?? 0;

              return (
                <article
                  key={job.id}
                  className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div>
                      <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1ebe4] text-[#9b6a3d]">
                          <BriefcaseBusiness size={19} />
                        </div>
                        <div>
                          <h2 className="text-xl font-semibold tracking-[-0.03em]">
                            {job.title}
                          </h2>
                          <p className="text-sm text-black/45">
                            {candidateCount} candidate{candidateCount === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>

                      <p className="max-w-2xl text-sm leading-6 text-black/60">
                        {job.description}
                      </p>
                    </div>

                    <span
                      className={
                        job.status === "Open"
                          ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200"
                          : "inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200"
                      }
                    >
                      {job.status === "Closed" ? <Lock size={12} /> : null}
                      {job.status}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {job.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-[#fbfaf8] px-3 py-1 text-xs font-medium text-black/60 ring-1 ring-black/10"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {job.status === "Closed" ? (
                    <p className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-200">
                      This opening is closed and cannot receive new candidates.
                    </p>
                  ) : null}
                </article>
              );
            })
          )}
        </section>

        <aside className="h-fit rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
          <h2 className="text-xl font-semibold tracking-[-0.03em]">
            Create a job opening
          </h2>
          <p className="mt-2 text-sm leading-6 text-black/50">
            Closed roles remain visible but are excluded from the add candidate
            flow.
          </p>

          <div className="mt-6">
            <CreateJobForm />
          </div>
        </aside>
      </div>
    </div>
  );
}
