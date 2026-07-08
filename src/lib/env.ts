export const appConfig = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  hrEmail: process.env.HR_EMAIL ?? "hr@rovehire.local",
  hrPassword: process.env.HR_PASSWORD ?? "RoveHire@12345",
  sessionSecret: process.env.SESSION_SECRET,
};

if (!appConfig.sessionSecret) {
  throw new Error("Missing SESSION_SECRET");
}