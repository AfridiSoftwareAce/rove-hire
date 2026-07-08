"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";

import { createJobAction, type CreateJobState } from "./actions";

const initialState: CreateJobState = {};

export function CreateJobForm() {
  const [state, formAction, isPending] = useActionState(
    createJobAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="title" className="mb-2 block text-sm font-medium">
          Job title
        </label>
        <input
          id="title"
          name="title"
          placeholder="Backend Engineer"
          className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          placeholder="Describe the role, expectations, and team context."
          className="w-full resize-none rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 py-3 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        />
      </div>

      <div>
        <label
          htmlFor="requiredSkills"
          className="mb-2 block text-sm font-medium"
        >
          Required skills
        </label>
        <input
          id="requiredSkills"
          name="requiredSkills"
          placeholder="Node.js, PostgreSQL, API Design"
          className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        />
        <p className="mt-2 text-xs text-black/45">Separate skills with commas.</p>
      </div>

      <div>
        <label htmlFor="status" className="mb-2 block text-sm font-medium">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue="Open"
          className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        >
          <option value="Open">Open</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {state.error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {state.success}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-4 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Plus size={17} />
        {isPending ? "Creating..." : "Create opening"}
      </button>
    </form>
  );
}