"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { hashToken } from "@/lib/tokens";
import { supabaseAdmin } from "@/lib/supabase/server";

export type CandidateApplicationState = {
  error?: string;
  success?: boolean;
};

const applicationSchema = z.object({
  token: z.string().trim().min(20),
  phone: z.string().trim().min(6, "Phone number is required."),
  currentLocation: z.string().trim().min(2, "Current location is required."),
  currentPosition: z.string().trim().min(2, "Current role is required."),
  noticePeriod: z.string().trim().min(2, "Notice period is required."),
  salaryExpectation: z.string().trim().min(2, "Salary expectation is required."),
  linkedinUrl: z
    .string()
    .trim()
    .url("Enter a valid LinkedIn URL.")
    .refine((value) => value.toLowerCase().includes("linkedin.com"), {
      message: "Please enter a LinkedIn profile URL.",
    }),
});

export async function submitCandidateApplicationAction(
  _previousState: CandidateApplicationState,
  formData: FormData,
): Promise<CandidateApplicationState> {
  const parsed = applicationSchema.safeParse({
    token: formData.get("token"),
    phone: formData.get("phone"),
    currentLocation: formData.get("currentLocation"),
    currentPosition: formData.get("currentPosition"),
    noticePeriod: formData.get("noticePeriod"),
    salaryExpectation: formData.get("salaryExpectation"),
    linkedinUrl: formData.get("linkedinUrl"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Please complete all application fields.",
    };
  }

  const hashedToken = hashToken(parsed.data.token);

  const { data: link, error: linkError } = await supabaseAdmin
    .from("candidate_application_links")
    .select("id, candidate_id, expires_at, used_at")
    .eq("token_hash", hashedToken)
    .maybeSingle();

  if (linkError) {
    return { error: "Unable to validate this application link." };
  }

  if (!link) {
    return { error: "This application link is invalid." };
  }

  if (link.used_at) {
    return { error: "This application link has already been used." };
  }

  if (new Date(link.expires_at).getTime() < Date.now()) {
    return { error: "This application link has expired." };
  }

  const now = new Date().toISOString();

  const { error: candidateError } = await supabaseAdmin
    .from("candidates")
    .update({
      phone: parsed.data.phone,
      current_location: parsed.data.currentLocation,
      current_position: parsed.data.currentPosition,
      notice_period: parsed.data.noticePeriod,
      salary_expectation: parsed.data.salaryExpectation,
      linkedin_url: parsed.data.linkedinUrl,
      status: "Form Submitted",
      last_activity_at: now,
    })
    .eq("id", link.candidate_id);

  if (candidateError) {
    return { error: "Unable to submit application. Please try again." };
  }

  const { error: usedError } = await supabaseAdmin
    .from("candidate_application_links")
    .update({
      used_at: now,
    })
    .eq("id", link.id);

  if (usedError) {
    return { error: "Application was saved, but link status could not update." };
  }

  await supabaseAdmin.from("candidate_events").insert({
    candidate_id: link.candidate_id,
    event_type: "form_submitted",
    title: "Application form submitted",
    description: "Candidate completed the public application form.",
    created_at: now,
  });

  revalidatePath("/candidates");
  revalidatePath(`/candidates/${link.candidate_id}`);

  return {
    success: true,
  };
}