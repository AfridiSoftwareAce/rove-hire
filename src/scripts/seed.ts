import { config } from "dotenv";
import { hash } from "bcryptjs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;
const hrEmail = process.env.HR_EMAIL ?? "hr@rovehire.local";
const hrPassword = process.env.HR_PASSWORD ?? "RoveHire@12345";

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error("Missing Supabase environment variables");
}

const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

type JobSeed = {
  key: string;
  title: string;
  description: string;
  requiredSkills: string[];
  status: "Open" | "Closed";
};

type CandidateSeed = {
  key: string;
  name: string;
  email: string;
  jobKey: string;
  status:
    | "Applied"
    | "Form Submitted"
    | "Interview Scheduled"
    | "Offer Sent"
    | "Rejected";
  phone?: string;
  currentLocation?: string;
  currentPosition?: string;
  noticePeriod?: string;
  salaryExpectation?: string;
  linkedinUrl?: string;
  rejectionReason?: string;
};

const jobs: JobSeed[] = [
  {
    key: "frontend",
    title: "Frontend Engineer",
    description:
      "Build polished product experiences for ROVE Hire using React, accessibility best practices, and strong UX judgment.",
    requiredSkills: ["React", "Next.js", "TypeScript", "UI Craft"],
    status: "Open",
  },
  {
    key: "backend",
    title: "Backend Engineer",
    description:
      "Own APIs, data models, authentication, file handling, and integrations for internal hiring workflows.",
    requiredSkills: ["Node.js", "PostgreSQL", "API Design", "Security"],
    status: "Open",
  },
  {
    key: "product",
    title: "Product Designer",
    description:
      "Design internal tools with clear flows, thoughtful empty states, and polished interaction details.",
    requiredSkills: ["Figma", "UX", "Design Systems", "Research"],
    status: "Closed",
  },
];

const candidates: CandidateSeed[] = [
  {
    key: "applied",
    name: "Aisha Rahman",
    email: "aisha.rahman@example.com",
    jobKey: "frontend",
    status: "Applied",
  },
  {
    key: "submitted",
    name: "Daniel Brooks",
    email: "daniel.brooks@example.com",
    jobKey: "backend",
    status: "Form Submitted",
    phone: "+1 415 555 0191",
    currentLocation: "San Francisco, CA",
    currentPosition: "Backend Developer",
    noticePeriod: "30 days",
    salaryExpectation: "USD 120,000",
    linkedinUrl: "https://linkedin.com/in/danielbrooks",
  },
  {
    key: "interviewed",
    name: "Maya Chen",
    email: "maya.chen@example.com",
    jobKey: "frontend",
    status: "Interview Scheduled",
    phone: "+1 646 555 0138",
    currentLocation: "New York, NY",
    currentPosition: "Senior Frontend Engineer",
    noticePeriod: "Immediate",
    salaryExpectation: "USD 135,000",
    linkedinUrl: "https://linkedin.com/in/mayachen",
  },
  {
    key: "offer",
    name: "Omar Haddad",
    email: "omar.haddad@example.com",
    jobKey: "backend",
    status: "Offer Sent",
    phone: "+971 50 555 0182",
    currentLocation: "Dubai, UAE",
    currentPosition: "Platform Engineer",
    noticePeriod: "45 days",
    salaryExpectation: "AED 420,000",
    linkedinUrl: "https://linkedin.com/in/omarhaddad",
  },
  {
    key: "rejected",
    name: "Priya Nair",
    email: "priya.nair@example.com",
    jobKey: "product",
    status: "Rejected",
    phone: "+91 98765 43210",
    currentLocation: "Bengaluru, India",
    currentPosition: "Product Designer",
    noticePeriod: "60 days",
    salaryExpectation: "INR 32 LPA",
    linkedinUrl: "https://linkedin.com/in/priyanair",
    rejectionReason:
      "Strong portfolio, but the current opening requires deeper internal tools experience.",
  },
];

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function createPdf(title: string, lines: string[]) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  page.drawText("ROVE", {
    x: 48,
    y: 728,
    size: 24,
    font: boldFont,
    color: rgb(0.12, 0.1, 0.08),
  });

  page.drawText(title, {
    x: 48,
    y: 680,
    size: 20,
    font: boldFont,
    color: rgb(0.12, 0.1, 0.08),
  });

  let y = 638;

  for (const line of lines) {
    page.drawText(line, {
      x: 48,
      y,
      size: 11,
      font,
      color: rgb(0.18, 0.16, 0.14),
      maxWidth: 510,
    });

    y -= 24;
  }

  page.drawLine({
    start: { x: 48, y: 116 },
    end: { x: 250, y: 116 },
    thickness: 1,
    color: rgb(0.18, 0.16, 0.14),
  });

  page.drawText("Authorized Signature", {
    x: 48,
    y: 92,
    size: 10,
    font,
    color: rgb(0.35, 0.32, 0.28),
  });

  return pdfDoc.save();
}

async function uploadPdf(bucket: string, path: string, title: string, lines: string[]) {
  const bytes = await createPdf(title, lines);

  const { error } = await supabase.storage.from(bucket).upload(path, bytes, {
    contentType: "application/pdf",
    upsert: true,
  });

  if (error) {
    throw error;
  }
}

async function seedHrUser() {
  const passwordHash = await hash(hrPassword, 12);

  const { error } = await supabase.from("hr_users").upsert(
    {
      email: hrEmail.toLowerCase(),
      password_hash: passwordHash,
      name: "ROVE HR",
    },
    { onConflict: "email" },
  );

  if (error) {
    throw error;
  }
}

async function clearSeedData() {
  const emails = candidates.map((candidate) => candidate.email);

  const { data: existingCandidates, error } = await supabase
    .from("candidates")
    .select("id")
    .in("email", emails);

  if (error) {
    throw error;
  }

  const candidateIds = (existingCandidates ?? []).map((candidate) => candidate.id);

  if (candidateIds.length > 0) {
    await supabase.from("candidate_events").delete().in("candidate_id", candidateIds);
    await supabase.from("generated_documents").delete().in("candidate_id", candidateIds);
    await supabase.from("interviews").delete().in("candidate_id", candidateIds);
    await supabase
      .from("candidate_application_links")
      .delete()
      .in("candidate_id", candidateIds);
    await supabase.from("candidates").delete().in("id", candidateIds);
  }

  await supabase
    .from("job_openings")
    .delete()
    .in(
      "title",
      jobs.map((job) => job.title),
    );
}

async function main() {
  await seedHrUser();
  await clearSeedData();

  const jobIdByKey = new Map<string, string>();

  for (const job of jobs) {
    const { data, error } = await supabase
      .from("job_openings")
      .insert({
        title: job.title,
        description: job.description,
        required_skills: job.requiredSkills,
        status: job.status,
      })
      .select("id")
      .single();

    if (error) {
      throw error;
    }

    jobIdByKey.set(job.key, data.id);
  }

  for (const [index, candidate] of candidates.entries()) {
    const jobOpeningId = jobIdByKey.get(candidate.jobKey);

    if (!jobOpeningId) {
      throw new Error(`Missing job for candidate ${candidate.name}`);
    }

    const resumePath = `seed/${candidate.key}-resume.pdf`;

    await uploadPdf("resumes", resumePath, `${candidate.name} Resume`, [
      `${candidate.name}`,
      candidate.currentPosition ?? "Candidate",
      candidate.email,
      candidate.phone ?? "Phone pending",
      "",
      "Professional summary",
      "Experienced candidate with strong communication, ownership, and execution skills.",
      "",
      "Selected highlights",
      "Led cross-functional work, improved team workflows, and delivered measurable product outcomes.",
    ]);

    const { data: createdCandidate, error: candidateError } = await supabase
      .from("candidates")
      .insert({
        job_opening_id: jobOpeningId,
        name: candidate.name,
        email: candidate.email,
        phone: candidate.phone ?? null,
        current_location: candidate.currentLocation ?? null,
        current_position: candidate.currentPosition ?? null,
        notice_period: candidate.noticePeriod ?? null,
        salary_expectation: candidate.salaryExpectation ?? null,
        linkedin_url: candidate.linkedinUrl ?? null,
        resume_path: resumePath,
        resume_filename: `${candidate.name.replaceAll(" ", "-").toLowerCase()}-resume.pdf`,
        status: candidate.status,
        rejection_reason: candidate.rejectionReason ?? null,
        last_activity_at: daysAgo(5 - index),
      })
      .select("id")
      .single();

    if (candidateError) {
      throw candidateError;
    }

    const candidateId = createdCandidate.id;

    await supabase.from("candidate_events").insert({
      candidate_id: candidateId,
      event_type: "applied",
      title: "Candidate added",
      description: `${candidate.name} was added to the pipeline.`,
      created_at: daysAgo(12 - index),
    });

    const magicToken = randomBytes(24).toString("hex");

    await supabase.from("candidate_application_links").insert({
      candidate_id: candidateId,
      token_hash: tokenHash(magicToken),
      expires_at: daysFromNow(14),
      used_at: candidate.status === "Applied" ? null : daysAgo(8 - index),
    });

    if (candidate.status !== "Applied") {
      await supabase.from("candidate_events").insert({
        candidate_id: candidateId,
        event_type: "form_submitted",
        title: "Application form submitted",
        description: "Candidate completed the public application form.",
        created_at: daysAgo(8 - index),
      });
    }

    if (candidate.key === "interviewed" || candidate.key === "offer") {
      const { data: interview, error: interviewError } = await supabase
        .from("interviews")
        .insert({
          candidate_id: candidateId,
          scheduled_at: daysAgo(candidate.key === "offer" ? 6 : 2),
          interview_type: candidate.key === "offer" ? "Technical" : "Screening",
          interviewer_name: candidate.key === "offer" ? "Nora Patel" : "Ethan Wells",
          notes:
            candidate.key === "offer"
              ? "Focus on backend architecture and ownership."
              : "Assess product thinking and frontend fundamentals.",
          status: "Completed",
          recommendation: candidate.key === "offer" ? "Hire" : "Maybe",
          feedback_note:
            candidate.key === "offer"
              ? "Excellent system design judgment and strong communication."
              : "Strong execution. Needs one more technical discussion before offer.",
          completed_at: daysAgo(candidate.key === "offer" ? 5 : 1),
        })
        .select("id")
        .single();

      if (interviewError) {
        throw interviewError;
      }

      await supabase.from("candidate_events").insert([
        {
          candidate_id: candidateId,
          event_type: "interview_scheduled",
          title: "Interview scheduled",
          description: `Interview scheduled with ${
            candidate.key === "offer" ? "Nora Patel" : "Ethan Wells"
          }.`,
          metadata: { interviewId: interview.id },
          created_at: daysAgo(candidate.key === "offer" ? 7 : 3),
        },
        {
          candidate_id: candidateId,
          event_type: "feedback_recorded",
          title: "Feedback recorded",
          description:
            candidate.key === "offer"
              ? "Recommendation: Hire."
              : "Recommendation: Maybe.",
          metadata: { interviewId: interview.id },
          created_at: daysAgo(candidate.key === "offer" ? 5 : 1),
        },
      ]);
    }

    if (candidate.key === "offer") {
      const offerPath = `seed/${candidate.key}-offer-letter.pdf`;
      const ndaPath = `seed/${candidate.key}-nda.pdf`;

      await uploadPdf("documents", offerPath, "Offer Letter", [
        `Dear ${candidate.name},`,
        "",
        "We are pleased to offer you the role of Backend Engineer at ROVE.",
        "Salary: AED 420,000 annually.",
        "Start date: 2026-08-15.",
        "Reporting manager: Nora Patel.",
        "Location: Dubai, UAE.",
        "",
        "We are excited about the experience and ownership you will bring to the team.",
      ]);

      await uploadPdf("documents", ndaPath, "Mutual Confidentiality Agreement", [
        `Candidate: ${candidate.name}`,
        `Date: ${new Date().toLocaleDateString("en-US")}`,
        "",
        "This agreement confirms that confidential business, product, hiring, and technical information shared during employment must remain private.",
        "The candidate agrees not to disclose proprietary information without written approval from ROVE.",
      ]);

      await supabase.from("generated_documents").insert([
        {
          candidate_id: candidateId,
          document_type: "Offer Letter",
          path: offerPath,
          filename: "omar-haddad-offer-letter.pdf",
          role_title: "Backend Engineer",
          salary_currency: "AED",
          salary_amount: 420000,
          start_date: "2026-08-15",
          reporting_manager_name: "Nora Patel",
          work_location: "Dubai, UAE",
        },
        {
          candidate_id: candidateId,
          document_type: "NDA",
          path: ndaPath,
          filename: "omar-haddad-nda.pdf",
          role_title: "Backend Engineer",
          salary_currency: "AED",
          salary_amount: 420000,
          start_date: "2026-08-15",
          reporting_manager_name: "Nora Patel",
          work_location: "Dubai, UAE",
        },
      ]);

      await supabase.from("candidate_events").insert({
        candidate_id: candidateId,
        event_type: "offer_sent",
        title: "Offer documents generated",
        description: "Offer Letter and NDA were generated and stored.",
        created_at: daysAgo(4),
      });
    }

    if (candidate.key === "rejected") {
      await supabase.from("candidate_events").insert({
        candidate_id: candidateId,
        event_type: "rejected",
        title: "Candidate rejected",
        description: candidate.rejectionReason,
        created_at: daysAgo(2),
      });
    }
  }

  console.log("Seed completed successfully");
  console.log(`HR login: ${hrEmail}`);
  console.log(`HR password: ${hrPassword}`);
  console.log("Created 3 jobs and 5 candidates with resumes, timeline events, interviews, and offer documents.");
}

main().catch((error) => {
  console.error("Seed failed");
  console.error(error);
  process.exit(1);
});