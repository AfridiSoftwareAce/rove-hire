"use client";

import { useActionState } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";

import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <main className="min-h-screen bg-[#f6f3ee] px-6 py-10 text-[#201b16]">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-2xl shadow-black/10 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="relative hidden min-h-[680px] overflow-hidden bg-[#16110d] p-12 text-white lg:block">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.16),transparent_28%),radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.12),transparent_22%),linear-gradient(135deg,#16110d,#392719_48%,#0f0c09)]" />
            <div className="relative z-10 flex h-full flex-col justify-between">
              <div>
                <div className="mb-12 inline-flex rounded-full border border-white/15 px-4 py-2 text-sm text-white/75">
                  ROVE internal hiring workspace
                </div>
                <h1 className="max-w-xl text-6xl font-semibold leading-[0.95] tracking-[-0.05em]">
                  Hire faster without losing the human detail.
                </h1>
              </div>

              <div className="grid gap-4">
                {[
                  "Track every candidate from resume to offer.",
                  "Schedule interviews and capture feedback.",
                  "Generate offer letters and NDAs in one place.",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/10 bg-white/10 p-5 text-sm text-white/80 backdrop-blur"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="flex min-h-[680px] items-center justify-center p-8 sm:p-12">
            <div className="w-full max-w-md">
              <div className="mb-10">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#201b16] text-white">
                  <LockKeyhole size={22} />
                </div>
                <p className="mb-3 text-sm font-medium uppercase tracking-[0.22em] text-[#9b6a3d]">
                  ROVE Hire
                </p>
                <h2 className="text-4xl font-semibold tracking-[-0.04em]">
                  Sign in to HR
                </h2>
                <p className="mt-4 text-sm leading-6 text-black/55">
                  Use the test HR credentials from the README or seeded
                  environment to review the hiring pipeline.
                </p>
              </div>

              <form action={formAction} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue="hr@rovehire.local"
                    autoComplete="email"
                    className="h-12 w-full rounded-2xl border border-black/10 bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#201b16] focus:bg-white focus:ring-4 focus:ring-black/5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium"
                  >
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    defaultValue="RoveHire@12345"
                    autoComplete="current-password"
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
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#201b16] px-5 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPending ? "Signing in..." : "Sign in"}
                  <ArrowRight
                    size={18}
                    className="transition group-hover:translate-x-0.5"
                  />
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}