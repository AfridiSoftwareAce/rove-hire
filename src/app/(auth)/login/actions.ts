"use server";

import { compare } from "bcryptjs";
import { redirect } from "next/navigation";

import { createSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please enter both email and password." };
  }

  const { data: user, error } = await supabaseAdmin
    .from("hr_users")
    .select("id, email, name, password_hash")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    return { error: "Unable to sign in right now. Please try again." };
  }

  if (!user) {
    return { error: "Invalid email or password." };
  }

  const passwordMatches = await compare(password, user.password_hash);

  if (!passwordMatches) {
    return { error: "Invalid email or password." };
  }

  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  redirect("/candidates");
}