"use client";

import { useActionState } from "react";
import { Copy, FileUp, Plus } from "lucide-react";

import { addCandidateAction, type AddCandidateState } from "./actions";

type JobOption = {
  id: string;
  title: string;
};

type AddCandidateFormProps = {
  jobs: JobOption[];
};

const initialState: AddCandidateState = {};

export function AddCandidateForm({ jobs }: AddCandidateFormProps) {
  const [state, formAction, isPending] = useActionState(
    addCandidateAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium">
          Candidate name
        </label>
        <input
          id="name"
          name="name"
          placeholder="Jane Cooper"
          className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">
          Candidate email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="jane@example.com"
          className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        />
      </div>

      <div>
        <label
          htmlFor="jobOpeningId"
          className="mb-2 block text-sm font-medium"
        >
          Job opening
        </label>
        <select
          id="jobOpeningId"
          name="jobOpeningId"
          className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        >
          <option value="">Select open role</option>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="resume" className="mb-2 block text-sm font-medium">
          Resume PDF
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-black/20 bg-[#fbfaf8] px-4 py-8 text-center transition hover:bg-white">
          <FileUp className="mb-3 text-black/45" size={28} />
          <span className="text-sm font-medium">Upload PDF resume</span>
          <span className="mt-1 text-xs text-black/45">Maximum size: 10 MB</span>
          <input
            id="resume"
            name="resume"
            type="file"
            accept="application/pdf"
            className="mt-4 text-sm"
          />
        </label>
      </div>

      {state.error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      ) : null}

      {state.magicLink ? (
        <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-semibold text-emerald-800">
            Candidate created. Copy this magic link:
          </p>
          <div className="mt-3 flex gap-2">
            <input
              readOnly
              value={state.magicLink}
              className="h-11 min-w-0 flex-1 rounded-2xl border border-emerald-200 bg-white px-3 text-xs text-emerald-900"
            />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(state.magicLink ?? "")}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 text-sm font-semibold text-white"
            >
              <Copy size={16} />
              Copy
            </button>
          </div>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending || jobs.length === 0}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-4 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Plus size={17} />
        {isPending ? "Adding..." : "Add candidate"}
      </button>
    </form>
  );
}