import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    candidateId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { candidateId } = await context.params;

  const { data: candidate, error } = await supabaseAdmin
    .from("candidates")
    .select("resume_bucket, resume_path")
    .eq("id", candidateId)
    .single();

  if (error || !candidate) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  const { data, error: signedUrlError } = await supabaseAdmin.storage
    .from(candidate.resume_bucket)
    .createSignedUrl(candidate.resume_path, 60);

  if (signedUrlError || !data?.signedUrl) {
    return NextResponse.json(
      { error: "Unable to create download link" },
      { status: 500 },
    );
  }

  return NextResponse.redirect(data.signedUrl);
}