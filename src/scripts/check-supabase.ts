import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error("Missing Supabase environment variables");
  }

  const supabase = createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data: tablesCheck, error: tablesError } = await supabase
    .from("job_openings")
    .select("id")
    .limit(1);

  if (tablesError) {
    throw tablesError;
  }

  const { data: buckets, error: bucketsError } =
    await supabase.storage.listBuckets();

  if (bucketsError) {
    throw bucketsError;
  }

  const bucketNames = buckets.map((bucket) => bucket.name).sort();

  console.log("Supabase connection OK");
  console.log("job_openings query rows:", tablesCheck.length);
  console.log("buckets:", bucketNames.join(", "));
}

main().catch((error) => {
  console.error("Supabase smoke test failed");
  console.error(error);
  process.exit(1);
});