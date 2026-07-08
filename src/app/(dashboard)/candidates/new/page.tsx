import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { supabaseAdmin } from "@/lib/supabase/server";
import { AddCandidateForm } from "./add-candidate-form";

export const dynamic = "force-dynamic";

type JobOption = {
  id: string;
  title: string;
};

export default async function NewCandidatePage() {
  const { data, error } = await supabaseAdmin
    .from("job_openings")
    .select("id, title")
    .eq("status", "Open")
    .order("title", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const jobs = (data ?? []) as JobOption[];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/candidates"
        className="inline-flex items-center gap-2 text-sm font-medium text-black/55 transition hover:text-black"
      >
        <ArrowLeft size={16} />
        Back to candidates
      </Link>

      <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm shadow-black/5">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#9b6a3d]">
          Manual intake
        </p>
        <h1 className="text-4xl font-semibold tracking-[-0.05em]">
          Add candidate
        </h1>
        <p className="mt-3 text-sm leading-6 text-black/55">
          Upload a resume, associate the candidate with an open role, and
          generate a secure 14-day magic link for the public application form.
        </p>

        <div className="mt-8">
          <AddCandidateForm jobs={jobs} />
        </div>
      </section>
    </div>
  );
}