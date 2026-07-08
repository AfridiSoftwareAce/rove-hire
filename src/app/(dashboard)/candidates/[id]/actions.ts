"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createNdaPdf, createOfferLetterPdf } from "@/lib/pdf";
import { supabaseAdmin } from "@/lib/supabase/server";

const candidateIdSchema = z.string().uuid();

export type ActionState = {
  error?: string;
  success?: string;
};

const scheduleInterviewSchema = z.object({
  candidateId: z.string().uuid(),
  date: z.string().min(1, "Interview date is required."),
  time: z.string().min(1, "Interview time is required."),
  interviewType: z.enum(["Screening", "Technical"]),
  interviewerName: z.string().trim().min(2, "Interviewer name is required."),
  notes: z.string().trim().optional(),
});

const completeInterviewSchema = z.object({
  candidateId: z.string().uuid(),
  interviewId: z.string().uuid(),
  recommendation: z.enum(["Hire", "No Hire", "Maybe"]),
  feedbackNote: z.string().trim().min(5, "Feedback note is required."),
});

const generateDocumentsSchema = z.object({
  candidateId: z.string().uuid(),
  roleTitle: z.string().trim().min(2, "Role title is required."),
  salaryCurrency: z.string().trim().min(3, "Currency is required."),
  salaryAmount: z.coerce.number().positive("Salary amount must be positive."),
  startDate: z.string().min(1, "Start date is required."),
  reportingManagerName: z
    .string()
    .trim()
    .min(2, "Reporting manager is required."),
  workLocation: z.string().trim().min(2, "Location is required."),
});

const rejectCandidateSchema = z.object({
  candidateId: z.string().uuid(),
  reason: z.string().trim().min(5, "Rejection reason is required."),
});

function getCandidatePath(candidateId: string) {
  return `/candidates/${candidateId}`;
}

async function touchCandidate(candidateId: string, status?: string) {
  const update: Record<string, string> = {
    last_activity_at: new Date().toISOString(),
  };

  if (status) {
    update.status = status;
  }

  const { error } = await supabaseAdmin
    .from("candidates")
    .update(update)
    .eq("id", candidateId);

  if (error) {
    throw error;
  }
}

export async function scheduleInterviewAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = scheduleInterviewSchema.safeParse({
    candidateId: formData.get("candidateId"),
    date: formData.get("date"),
    time: formData.get("time"),
    interviewType: formData.get("interviewType"),
    interviewerName: formData.get("interviewerName"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check interview details.",
    };
  }

  const scheduledAt = new Date(
    `${parsed.data.date}T${parsed.data.time}:00`,
  ).toISOString();

  const { data: interview, error } = await supabaseAdmin
    .from("interviews")
    .insert({
      candidate_id: parsed.data.candidateId,
      scheduled_at: scheduledAt,
      interview_type: parsed.data.interviewType,
      interviewer_name: parsed.data.interviewerName,
      notes: parsed.data.notes || null,
      status: "Scheduled",
    })
    .select("id")
    .single();

  if (error) {
    return { error: "Unable to schedule interview. Please try again." };
  }

  await touchCandidate(parsed.data.candidateId, "Interview Scheduled");

  await supabaseAdmin.from("candidate_events").insert({
    candidate_id: parsed.data.candidateId,
    event_type: "interview_scheduled",
    title: "Interview scheduled",
    description: `${parsed.data.interviewType} interview scheduled with ${parsed.data.interviewerName}.`,
    metadata: { interviewId: interview.id },
  });

  revalidatePath("/candidates");
  revalidatePath("/interviews");
  revalidatePath(getCandidatePath(parsed.data.candidateId));

  return { success: "Interview scheduled." };
}

export async function completeInterviewAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = completeInterviewSchema.safeParse({
    candidateId: formData.get("candidateId"),
    interviewId: formData.get("interviewId"),
    recommendation: formData.get("recommendation"),
    feedbackNote: formData.get("feedbackNote"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check feedback details.",
    };
  }

  const completedAt = new Date().toISOString();

  const { error } = await supabaseAdmin
    .from("interviews")
    .update({
      status: "Completed",
      recommendation: parsed.data.recommendation,
      feedback_note: parsed.data.feedbackNote,
      completed_at: completedAt,
    })
    .eq("id", parsed.data.interviewId)
    .eq("candidate_id", parsed.data.candidateId);

  if (error) {
    return { error: "Unable to save interview feedback." };
  }

  await touchCandidate(parsed.data.candidateId);

  await supabaseAdmin.from("candidate_events").insert({
    candidate_id: parsed.data.candidateId,
    event_type: "feedback_recorded",
    title: "Feedback recorded",
    description: `Recommendation: ${parsed.data.recommendation}.`,
    metadata: { interviewId: parsed.data.interviewId },
  });

  revalidatePath("/interviews");
  revalidatePath(getCandidatePath(parsed.data.candidateId));

  return { success: "Feedback recorded." };
}

export async function generateDocumentsAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = generateDocumentsSchema.safeParse({
    candidateId: formData.get("candidateId"),
    roleTitle: formData.get("roleTitle"),
    salaryCurrency: formData.get("salaryCurrency"),
    salaryAmount: formData.get("salaryAmount"),
    startDate: formData.get("startDate"),
    reportingManagerName: formData.get("reportingManagerName"),
    workLocation: formData.get("workLocation"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Please check document details.",
    };
  }

  const { data: candidate, error: candidateError } = await supabaseAdmin
    .from("candidates")
    .select("id, name, status")
    .eq("id", parsed.data.candidateId)
    .single();

  if (candidateError || !candidate) {
    return { error: "Candidate not found." };
  }

  if (!["Interview Scheduled", "Offer Sent", "Hired"].includes(candidate.status)) {
    return {
      error: "Offer documents can only be generated after an interview is scheduled.",
    };
  }

  const timestamp = new Date().toISOString().replaceAll(":", "-");
  const folder = `${parsed.data.candidateId}/${timestamp}`;
  const offerPath = `${folder}/offer-letter.pdf`;
  const ndaPath = `${folder}/nda.pdf`;

  const offerPdf = await createOfferLetterPdf({
    candidateName: candidate.name,
    roleTitle: parsed.data.roleTitle,
    salaryCurrency: parsed.data.salaryCurrency,
    salaryAmount: parsed.data.salaryAmount,
    startDate: parsed.data.startDate,
    reportingManagerName: parsed.data.reportingManagerName,
    workLocation: parsed.data.workLocation,
  });

  const ndaPdf = await createNdaPdf({
    candidateName: candidate.name,
  });

  const offerUpload = await supabaseAdmin.storage
    .from("documents")
    .upload(offerPath, offerPdf, {
      contentType: "application/pdf",
      upsert: true,
    });

  if (offerUpload.error) {
    return { error: "Unable to upload offer letter." };
  }

  const ndaUpload = await supabaseAdmin.storage.from("documents").upload(ndaPath, ndaPdf, {
    contentType: "application/pdf",
    upsert: true,
  });

  if (ndaUpload.error) {
    return { error: "Unable to upload NDA." };
  }

  const commonDocumentFields = {
    candidate_id: parsed.data.candidateId,
    role_title: parsed.data.roleTitle,
    salary_currency: parsed.data.salaryCurrency,
    salary_amount: parsed.data.salaryAmount,
    start_date: parsed.data.startDate,
    reporting_manager_name: parsed.data.reportingManagerName,
    work_location: parsed.data.workLocation,
  };

  const { error: documentError } = await supabaseAdmin
    .from("generated_documents")
    .insert([
      {
        ...commonDocumentFields,
        document_type: "Offer Letter",
        path: offerPath,
        filename: `${candidate.name.replaceAll(" ", "-").toLowerCase()}-offer-letter.pdf`,
      },
      {
        ...commonDocumentFields,
        document_type: "NDA",
        path: ndaPath,
        filename: `${candidate.name.replaceAll(" ", "-").toLowerCase()}-nda.pdf`,
      },
    ]);

  if (documentError) {
    return { error: "Documents were uploaded, but database save failed." };
  }

  await touchCandidate(parsed.data.candidateId, "Offer Sent");

  await supabaseAdmin.from("candidate_events").insert({
    candidate_id: parsed.data.candidateId,
    event_type: "offer_sent",
    title: "Offer documents generated",
    description: "Offer Letter and NDA were generated and stored.",
  });

  revalidatePath("/candidates");
  revalidatePath(getCandidatePath(parsed.data.candidateId));

  return { success: "Offer Letter and NDA generated." };
}

export async function markHiredAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const candidateId = candidateIdSchema.safeParse(formData.get("candidateId"));

  if (!candidateId.success) {
    return { error: "Invalid candidate." };
  }

  const { data: documents, error: documentsError } = await supabaseAdmin
    .from("generated_documents")
    .select("id")
    .eq("candidate_id", candidateId.data)
    .limit(1);

  if (documentsError) {
    return { error: "Unable to verify offer documents." };
  }

  if (!documents || documents.length === 0) {
    return { error: "Candidate can be hired only after offer documents exist." };
  }

  await touchCandidate(candidateId.data, "Hired");

  await supabaseAdmin.from("candidate_events").insert({
    candidate_id: candidateId.data,
    event_type: "hired",
    title: "Candidate hired",
    description: "Candidate was marked as hired.",
  });

  revalidatePath("/candidates");
  revalidatePath(getCandidatePath(candidateId.data));

  return { success: "Candidate marked as hired." };
}

export async function rejectCandidateAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = rejectCandidateSchema.safeParse({
    candidateId: formData.get("candidateId"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Rejection reason is required.",
    };
  }

  const now = new Date().toISOString();

  const { error } = await supabaseAdmin
    .from("candidates")
    .update({
      status: "Rejected",
      rejection_reason: parsed.data.reason,
      last_activity_at: now,
    })
    .eq("id", parsed.data.candidateId)
    .not("status", "in", '("Hired","Rejected")');

  if (error) {
    return { error: "Unable to reject candidate." };
  }

  await supabaseAdmin.from("candidate_events").insert({
    candidate_id: parsed.data.candidateId,
    event_type: "rejected",
    title: "Candidate rejected",
    description: parsed.data.reason,
    created_at: now,
  });

  revalidatePath("/candidates");
  revalidatePath(getCandidatePath(parsed.data.candidateId));

  return { success: "Candidate rejected." };
}