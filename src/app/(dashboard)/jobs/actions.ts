"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { supabaseAdmin } from "@/lib/supabase/server";

export type CreateJobState = {
  error?: string;
  success?: string;
};

const createJobSchema = z.object({
  title: z.string().trim().min(2, "Title is required."),
  description: z.string().trim().min(10, "Description should be at least 10 characters."),
  requiredSkills: z.string().trim().min(2, "Add at least one required skill."),
  status: z.enum(["Open", "Closed"]),
});

export async function createJobAction(
  _previousState: CreateJobState,
  formData: FormData,
): Promise<CreateJobState> {
  const parsed = createJobSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    requiredSkills: formData.get("requiredSkills"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check the job details.",
    };
  }

  const skills = parsed.data.requiredSkills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  const { error } = await supabaseAdmin.from("job_openings").insert({
    title: parsed.data.title,
    description: parsed.data.description,
    required_skills: skills,
    status: parsed.data.status,
  });

  if (error) {
    return { error: "Unable to create job opening. Please try again." };
  }

  revalidatePath("/jobs");

  return {
    success: "Job opening created successfully.",
  };
}