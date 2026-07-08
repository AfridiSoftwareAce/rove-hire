export type CandidateStatus =
  | "Applied"
  | "Form Submitted"
  | "Interview Scheduled"
  | "Offer Sent"
  | "Hired"
  | "Rejected";

export type JobStatus = "Open" | "Closed";

export type InterviewType = "Screening" | "Technical";

export type InterviewStatus = "Scheduled" | "Completed";

export type InterviewRecommendation = "Hire" | "No Hire" | "Maybe";

export type DocumentType = "Offer Letter" | "NDA";

export type CandidateRow = {
  id: string;
  name: string;
  email: string;
  status: CandidateStatus;
  last_activity_at: string;
  job_openings: {
    title: string;
  } | null;
};