# ROVE Hire

ROVE Hire is a full-stack internal recruitment tool for managing candidates from resume intake to offer document generation. It includes an HR dashboard, job openings, candidate profiles, magic-link candidate applications, interview tracking, resume storage, offer letter generation, NDA generation, and final hiring decisions.

## Live app

Production URL: _Add Vercel URL here after deployment_

## Test HR credentials

Email: `hr@rovehire.local`  
Password: `RoveHire@12345`

## Tech stack

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS
- **Backend:** Next.js Server Actions and Route Handlers
- **Database:** Supabase Postgres
- **File storage:** Supabase Storage
- **Authentication:** Secure HTTP-only cookie session for HR users
- **PDF generation:** `pdf-lib`
- **Hosting:** Vercel

I chose Next.js because the assessment is product-flow heavy and benefits from a single full-stack app with server-rendered pages, server actions, and API routes. Supabase was chosen because it gives hosted Postgres and private file storage in one place, which keeps candidate data, resumes, and generated PDFs persistent after deployment.

## Features

### HR sign-in and dashboard

HR users must sign in before accessing the internal dashboard. The candidate dashboard shows every candidate in the hiring pipeline with candidate name, applied role, current status, and last activity date.

The dashboard supports:

- Searching by candidate name, email, or role
- Filtering by candidate status
- Opening the full candidate profile by clicking a row

### Job openings

HR can create job openings with:

- Title
- Description
- Required skills
- Status: Open or Closed

Closed openings remain visible but cannot receive new candidates.

### Manual candidate intake

HR can add a candidate manually by uploading a PDF resume, selecting an open job, and entering the candidate name and email.

On submit, the app:

- Uploads the resume to Supabase Storage
- Creates the candidate in `Applied` status
- Generates a secure magic link
- Shows the magic link in the UI for HR to copy

### Public candidate application

The magic link opens a public application page without HR login.

The candidate fills in:

- Phone number
- Current location
- Current role
- Notice period
- Salary expectation
- LinkedIn URL

Magic links expire after 14 days and are one-time-use. After submission, the candidate status moves to `Form Submitted`.

### Interviews

From the candidate profile, HR can schedule interviews with:

- Date
- Time
- Interview type: Screening or Technical
- Interviewer name
- Optional notes

Scheduled interviews appear on the candidate profile and on the Interviews page. HR can mark an interview as completed and record a Hire / No Hire / Maybe recommendation with feedback notes.

### Candidate profile

The candidate profile is the central workspace for a candidate. It shows:

- Basic candidate information
- Resume download link
- Current status
- Timeline events ordered most recent first
- Interviews and feedback
- Generated offer documents
- Contextual actions based on candidate status

### Offer letter and NDA generation

From a candidate profile in `Interview Scheduled` or later, HR can generate two PDFs:

- Offer Letter
- NDA

The form captures:

- Role title
- Salary currency and amount
- Start date
- Reporting manager
- Location

The generated PDFs are stored in Supabase Storage and can be downloaded later from the candidate profile. After generation, the candidate status moves to `Offer Sent`.

### Final decision

HR can mark a candidate as:

- `Hired`
- `Rejected`

A candidate can only be marked as hired after offer documents have been generated. Rejection requires a reason, and the reason is stored on the candidate profile and timeline.

## Seed data

The app includes a seed script that creates:

- 1 HR user
- 3 sample job openings
- 5 sample candidates in different states:
  - Applied
  - Form Submitted
  - Interview Scheduled with feedback
  - Offer Sent with downloadable PDFs
  - Rejected

Run:

```bash
npm run seed
Local setup

Install dependencies:

npm install

Create .env.local using .env.example, then fill in Supabase credentials.

Run the database SQL schema in Supabase SQL Editor.

Start the app:

npm run dev

Run checks:

npm run lint
npm run build
PDF generation approach

PDFs are generated server-side using pdf-lib. I used this because it works well in server-side JavaScript, gives direct control over layout, and does not require a browser rendering service.

At scale, I would likely move PDF generation into a background job, add template versioning, and store richer document metadata so HR can regenerate or audit documents more easily.

Hosting

The app is intended to be hosted on Vercel. Supabase hosts the Postgres database and private file storage buckets for resumes and generated documents.

For production deployment, the following environment variables must be configured in Vercel:

NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY
SESSION_SECRET
HR_EMAIL
HR_PASSWORD
What I would improve with more time

If I had another two days, I would add:

Better mobile table layouts
Email delivery for candidate magic links
Role-based users for HR and hiring managers
More detailed audit logs
Candidate notes and internal comments
Calendar integration for interviews
Safer document regeneration/version history
Automated tests for magic-link expiry, one-time-use behavior, and status transitions
Known production considerations

This take-home version is intentionally focused on the end-to-end product flow. Before production use, I would strengthen:

Full authorization rules per HR user
Rate limiting on public magic-link submissions
More robust upload scanning and file validation
Formal error monitoring
Automated backups and audit trails

---

## 3. Run final checks

Use **Command Prompt**:

```bat
cd /d C:\Users\waray\rove-hire

npm run lint
npm run build
git status --short