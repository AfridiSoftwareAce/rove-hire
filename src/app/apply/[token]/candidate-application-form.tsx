"use client";

import { useActionState } from "react";
import { CheckCircle2, Send } from "lucide-react";

import {
  submitCandidateApplicationAction,
  type CandidateApplicationState,
} from "./actions";

type CandidateApplicationFormProps = {
  token: string;
  candidateName: string;
};

const initialState: CandidateApplicationState = {};

export function CandidateApplicationForm({
  token,
  candidateName,
}: CandidateApplicationFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitCandidateApplicationAction,
    initialState,
  );

  if (state.success) {
    return (
      <div className="rounded-[2rem] border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto mb-4 text-emerald-700" size={42} />
        <h2 className="text-2xl font-semibold tracking-[-0.04em] text-emerald-950">
          Application submitted
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-emerald-800/75">
          Thanks, {candidateName}. Your application details have been sent to
          the ROVE hiring team. You can now close this page.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="token" value={token} />

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="phone" className="mb-2 block text-sm font-medium">
            Phone number
          </label>
          <input
            id="phone"
            name="phone"
            placeholder="+1 555 0123"
            className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
          />
        </div>

        <div>
          <label
            htmlFor="currentLocation"
            className="mb-2 block text-sm font-medium"
          >
            Current location
          </label>
          <input
            id="currentLocation"
            name="currentLocation"
            placeholder="Dubai, UAE"
            className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="currentPosition"
          className="mb-2 block text-sm font-medium"
        >
          Current role
        </label>
        <input
          id="currentPosition"
          name="currentPosition"
          placeholder="Senior Backend Engineer"
          className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="noticePeriod"
            className="mb-2 block text-sm font-medium"
          >
            Notice period
          </label>
          <input
            id="noticePeriod"
            name="noticePeriod"
            placeholder="30 days"
            className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
          />
        </div>

        <div>
          <label
            htmlFor="salaryExpectation"
            className="mb-2 block text-sm font-medium"
          >
            Salary expectation
          </label>
          <input
            id="salaryExpectation"
            name="salaryExpectation"
            placeholder="USD 120,000"
            className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
          />
        </div>
      </div>

      <div>
        <label htmlFor="linkedinUrl" className="mb-2 block text-sm font-medium">
          LinkedIn URL
        </label>
        <input
          id="linkedinUrl"
          name="linkedinUrl"
          type="url"
          placeholder="https://linkedin.com/in/your-profile"
          className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
        />
      </div>

      {state.error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-5 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send size={17} />
        {isPending ? "Submitting..." : "Submit application"}
      </button>
    </form>
  );
}