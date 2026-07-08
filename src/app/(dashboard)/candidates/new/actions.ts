"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { appConfig } from "@/lib/env";
import { generatePublicToken, hashToken } from "@/lib/tokens";
import { supabaseAdmin } from "@/lib/supabase/server";

const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024;

export type AddCandidateState = {
  error?: string;
  magicLink?: string;
};

const addCandidateSchema = z.object({
  name: z.string().trim().min(2, "Candidate name is required."),
  email: z.string().trim().email("Enter a valid candidate email."),
  jobOpeningId: z.string().uuid("Please select a job opening."),
});

export async function addCandidateAction(
  _previousState: AddCandidateState,
  formData: FormData,
): Promise<AddCandidateState> {
  const parsed = addCandidateSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    jobOpeningId: formData.get("jobOpeningId"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Please check the candidate details.",
    };
  }

  const resume = formData.get("resume");

  if (!(resume instanceof File) || resume.size === 0) {
    return { error: "Please upload a PDF resume." };
  }

  if (resume.type !== "application/pdf") {
    return { error: "Resume must be a PDF file." };
  }

  if (resume.size > MAX_RESUME_SIZE_BYTES) {
    return { error: "Resume must be 10 MB or smaller." };
  }

  const { data: job, error: jobError } = await supabaseAdmin
    .from("job_openings")
    .select("id, status")
    .eq("id", parsed.data.jobOpeningId)
    .single();

  if (jobError || !job) {
    return { error: "Selected job opening could not be found." };
  }

  if (job.status !== "Open") {
    return { error: "Closed openings cannot receive new candidates." };
  }

  const token = generatePublicToken();
  const resumePath = `manual/${Date.now()}-${crypto.randomUUID()}-${resume.name}`;

  const { error: uploadError } = await supabaseAdmin.storage
    .from("resumes")
    .upload(resumePath, resume, {
      contentType: resume.type,
      upsert: false,
    });

  if (uploadError) {
    return { error: "Resume upload failed. Please try again." };
  }

  const { data: candidate, error: candidateError } = await supabaseAdmin
    .from("candidates")
    .insert({
      job_opening_id: parsed.data.jobOpeningId,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      resume_path: resumePath,
      resume_filename: resume.name,
      status: "Applied",
      last_activity_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (candidateError) {
    await supabaseAdmin.storage.from("resumes").remove([resumePath]);
    return { error: "Unable to create candidate. Please try again." };
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 14);

  const { error: linkError } = await supabaseAdmin
    .from("candidate_application_links")
    .insert({
      candidate_id: candidate.id,
      token_hash: hashToken(token),
      expires_at: expiresAt.toISOString(),
    });

  if (linkError) {
    return {
      error:
        "Candidate was created, but magic link generation failed. Please retry from the profile later.",
    };
  }

  await supabaseAdmin.from("candidate_events").insert({
    candidate_id: candidate.id,
    event_type: "applied",
    title: "Candidate added",
    description: `${parsed.data.name} was manually added by HR.`,
  });

  revalidatePath("/candidates");
  revalidatePath("/jobs");

  return {
    magicLink: `${appConfig.appUrl}/apply/${token}`,
  };
}