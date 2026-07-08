import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    documentId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { documentId } = await context.params;

  const { data: document, error } = await supabaseAdmin
    .from("generated_documents")
    .select("bucket, path")
    .eq("id", documentId)
    .single();

  if (error || !document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const { data, error: signedUrlError } = await supabaseAdmin.storage
    .from(document.bucket)
    .createSignedUrl(document.path, 60);

  if (signedUrlError || !data?.signedUrl) {
    return NextResponse.json(
      { error: "Unable to create download link" },
      { status: 500 },
    );
  }

  return NextResponse.redirect(data.signedUrl);
}