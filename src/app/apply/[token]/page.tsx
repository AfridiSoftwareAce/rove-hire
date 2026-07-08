import { format } from "date-fns";
import { AlertTriangle, Clock3, LockKeyhole } from "lucide-react";

import { hashToken } from "@/lib/tokens";
import { supabaseAdmin } from "@/lib/supabase/server";
import { CandidateApplicationForm } from "./candidate-application-form";

export const dynamic = "force-dynamic";

type ApplyPageProps = {
    params: Promise<{
        token: string;
    }>;
};

type Candidate = {
    id: string;
    name: string;
    email: string;
    job_opening_id: string;
};

type JobOpening = {
    title: string;
};

function StateScreen({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <main className="min-h-screen bg-[#f6f3ee] px-6 py-10 text-[#201b16]">
            <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-2xl items-center justify-center">
                <section className="w-full rounded-[2rem] border border-black/10 bg-white p-8 text-center shadow-xl shadow-black/10">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-700">
                        <AlertTriangle size={26} />
                    </div>
                    <h1 className="text-3xl font-semibold tracking-[-0.04em]">
                        {title}
                    </h1>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-black/55">
                        {description}
                    </p>
                </section>
            </div>
        </main>
    );
}

export default async function ApplyPage({ params }: ApplyPageProps) {
    const { token } = await params;
    const hashedToken = hashToken(token);

    const { data: link, error: linkError } = await supabaseAdmin
        .from("candidate_application_links")
        .select("candidate_id, expires_at, used_at")
        .eq("token_hash", hashedToken)
        .maybeSingle();

    if (linkError || !link) {
        return (
            <StateScreen
                title="Application link not found"
                description="This link is invalid or no longer available. Please contact the ROVE hiring team if you believe this is a mistake."
            />
        );
    }

    if (link.used_at) {
        return (
            <StateScreen
                title="Application already submitted"
                description="This magic link is one-time-use and has already been submitted. Thank you for completing your application."
            />
        );
    }

    const linkExpiresAt = new Date(link.expires_at);
    const linkIsExpired = linkExpiresAt.getTime() < new Date().getTime();

    if (linkIsExpired) {
        return (
            <StateScreen
                title="This link has expired"
                description="Application magic links expire after 14 days. Please contact the ROVE hiring team for a new link."
            />
        );
    }

    const { data: candidate, error: candidateError } = await supabaseAdmin
        .from("candidates")
        .select("id, name, email, job_opening_id")
        .eq("id", link.candidate_id)
        .single();

    if (candidateError || !candidate) {
        return (
            <StateScreen
                title="Candidate not found"
                description="We could not find the candidate attached to this application link."
            />
        );
    }

    const { data: job } = await supabaseAdmin
        .from("job_openings")
        .select("title")
        .eq("id", (candidate as Candidate).job_opening_id)
        .maybeSingle();

    const safeCandidate = candidate as Candidate;
    const safeJob = job as JobOpening | null;

    return (
        <main className="min-h-screen bg-[#f6f3ee] px-6 py-10 text-[#201b16]">
            <div className="mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[0.85fr_1.15fr]">
                <section className="rounded-[2rem] border border-black/10 bg-[#18130f] p-8 text-white shadow-xl shadow-black/10">
                    <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#18130f]">
                        <LockKeyhole size={22} />
                    </div>

                    <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-white/45">
                        ROVE Hire
                    </p>
                    <h1 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em]">
                        Complete your application
                    </h1>

                    <div className="mt-8 space-y-4 rounded-[1.5rem] border border-white/10 bg-white/10 p-5">
                        <div>
                            <p className="text-xs uppercase tracking-[0.16em] text-white/40">
                                Candidate
                            </p>
                            <p className="mt-1 font-semibold">{safeCandidate.name}</p>
                            <p className="mt-1 text-sm text-white/50">{safeCandidate.email}</p>
                        </div>

                        <div>
                            <p className="text-xs uppercase tracking-[0.16em] text-white/40">
                                Role
                            </p>
                            <p className="mt-1 font-semibold">
                                {safeJob?.title ?? "Selected ROVE role"}
                            </p>
                        </div>

                        <div className="flex items-start gap-3 rounded-2xl bg-black/20 p-4 text-sm text-white/65">
                            <Clock3 className="mt-0.5 shrink-0" size={17} />
                            <p>
                                This link expires on{" "}
                                {format(new Date(link.expires_at), "PPP p")} and can only be
                                used once.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-xl shadow-black/10 sm:p-8">
                    <h2 className="text-3xl font-semibold tracking-[-0.04em]">
                        Basic information
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-black/55">
                        These details help the ROVE team prepare for the next step in the
                        hiring process.
                    </p>

                    <div className="mt-8">
                        <CandidateApplicationForm
                            token={token}
                            candidateName={safeCandidate.name}
                        />
                    </div>
                </section>
            </div>
        </main>
    );
}