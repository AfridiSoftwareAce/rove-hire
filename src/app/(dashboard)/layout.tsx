import Link from "next/link";
import { redirect } from "next/navigation";
import { BriefcaseBusiness, CalendarDays, LogOut, UsersRound } from "lucide-react";

import { destroySession, requireSession } from "@/lib/auth";

async function logoutAction() {
  "use server";

  await destroySession();
  redirect("/login");
}

const navItems = [
  {
    href: "/candidates",
    label: "Candidates",
    icon: UsersRound,
  },
  {
    href: "/jobs",
    label: "Jobs",
    icon: BriefcaseBusiness,
  },
  {
    href: "/interviews",
    label: "Interviews",
    icon: CalendarDays,
  },
];

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireSession();

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#201b16]">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-black/10 bg-[#18130f] p-6 text-white lg:block">
        <div className="mb-10">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#18130f]">
            RH
          </div>
          <h1 className="text-xl font-semibold tracking-[-0.03em]">
            ROVE Hire
          </h1>
          <p className="mt-1 text-sm text-white/50">Recruitment operations</p>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-white/72 transition hover:bg-white/10 hover:text-white"
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute inset-x-6 bottom-6 rounded-3xl border border-white/10 bg-white/10 p-4">
          <p className="text-sm font-medium">{session.name}</p>
          <p className="mt-1 truncate text-xs text-white/50">{session.email}</p>

          <form action={logoutAction} className="mt-4">
            <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-3 py-2 text-sm font-semibold text-[#18130f] transition hover:bg-white/90">
              <LogOut size={16} />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="lg:pl-72">
        <div className="mx-auto min-h-screen w-full max-w-7xl px-5 py-6 sm:px-8 lg:px-10">
          {children}
        </div>
      </main>
    </div>
  );
}