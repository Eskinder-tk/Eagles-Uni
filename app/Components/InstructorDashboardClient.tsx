"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Mail,
  ShieldCheck,
  Users,
  UserRound,
} from "lucide-react";

type InstructorDashboardData = {
  id: number;
  instructorCode: string;
  name: string;
  email: string;
  profileUrl: string | null;
};

type InstructorDashboardClientProps = {
  instructor: InstructorDashboardData;
};

// Change these paths to match your actual Portal routes.
const quickActions = [
  {
    title: "My courses",
    description: "View the courses assigned to you.",
    href: "/Portal/Instructor/Courses",
    icon: BookOpen,
    iconStyle:
      "bg-blue-50 text-[#094d7a] dark:bg-sky-950 dark:text-sky-300",
  },
  {
    title: "My students",
    description: "View students enrolled in your courses.",
    href: "/Portal/Instructor/Students",
    icon: Users,
    iconStyle:
      "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  },
  {
    title: "Grade management",
    description: "Enter, review, and submit course grades.",
    href: "/Portal/Instructor/Grades",
    icon: ClipboardList,
    iconStyle:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  {
    title: "Academic records",
    description: "Review academic information for your courses.",
    href: "/Portal/Instructor/AcademicRecords",
    icon: GraduationCap,
    iconStyle:
      "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  },
];

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function InstructorDashboardClient({
  instructor,
}: InstructorDashboardClientProps) {
  const firstName =
    instructor.name.trim().split(/\s+/)[0] || "Instructor";

  const initials = getInitials(instructor.name);

  return (
    <main className="min-h-screen px-4 py-8 text-slate-900 transition-colors duration-200 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Welcome heading */}
        <header>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#094d7a] dark:text-sky-300">
            Eagles-Uni / Instructor portal
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Welcome back, {firstName}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
            Manage your teaching activities, access your assigned
            courses, and keep track of student assessment tasks.
          </p>
        </header>

        {/* Instructor identity card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">

          <div className="h-2 bg-gradient-to-r from-[#094d7a] via-blue-600 to-cyan-500" />

          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">

            <div className="flex min-w-0 items-center gap-4">
              {instructor.profileUrl ? (
                <div
                  role="img"
                  aria-label={`${instructor.name}'s profile photo`}
                  className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 bg-cover bg-center dark:border-slate-600"
                  style={{
                    backgroundImage: `url("${instructor.profileUrl}")`,
                  }}
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-xl font-bold text-[#094d7a] dark:bg-sky-950 dark:text-sky-300">
                  {initials || <UserRound size={26} />}
                </div>
              )}

              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                    {instructor.name}
                  </h2>

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <ShieldCheck size={13} />
                    Instructor account
                  </span>
                </div>

                <p className="break-all text-sm text-slate-500 dark:text-slate-400">
                  {instructor.email}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900 sm:min-w-52">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Instructor ID
              </p>

              <p className="mt-1 font-semibold tracking-wide text-slate-900 dark:text-white">
                {instructor.instructorCode}
              </p>
            </div>

          </div>
        </section>

        {/* Quick actions */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Teaching workspace
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Choose an area to continue your work.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex min-h-48 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#094d7a] dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600 dark:focus-visible:ring-sky-400"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.iconStyle}`}
                    >
                      <Icon size={22} />
                    </span>

                    <ArrowRight
                      size={18}
                      className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#094d7a] dark:text-slate-500 dark:group-hover:text-sky-300"
                    />
                  </div>

                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {action.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {action.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Account information and guidance */}
        <section className="grid gap-5 lg:grid-cols-2">

          {/* Account information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#094d7a] dark:bg-sky-950 dark:text-sky-300">
                <UserRound size={20} />
              </span>

              <div>
                <h2 className="font-semibold text-slate-900 dark:text-white">
                  Account information
                </h2>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your instructor account details
                </p>
              </div>
            </div>

            <dl className="space-y-4">

              <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
                <dt className="text-sm text-slate-500 dark:text-slate-400">
                  Full name
                </dt>

                <dd className="text-sm font-medium text-slate-900 dark:text-white">
                  {instructor.name}
                </dd>
              </div>

              <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Mail size={15} />
                  Email address
                </dt>

                <dd className="break-all text-sm font-medium text-slate-900 dark:text-white">
                  {instructor.email}
                </dd>
              </div>

              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <GraduationCap size={15} />
                  Instructor code
                </dt>

                <dd className="text-sm font-medium text-slate-900 dark:text-white">
                  {instructor.instructorCode}
                </dd>
              </div>

            </dl>
          </div>

          {/* Instructor guidance */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5 dark:border-sky-900/60 dark:bg-sky-950/30 sm:p-6">

            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#094d7a] dark:bg-slate-800 dark:text-sky-300">
                <CalendarDays size={20} />
              </span>

              <h2 className="font-semibold text-slate-900 dark:text-white">
                Instructor workspace
              </h2>
            </div>

            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
              Use your teaching workspace to access assigned courses,
              review class lists, and manage student grades. Course and
              student information will appear in the corresponding
              sections once they have been assigned to your account.
            </p>

            <div className="mt-5 flex items-start gap-2 rounded-xl bg-white/80 p-3 text-xs leading-5 text-slate-600 dark:bg-slate-900/70 dark:text-slate-300">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-[#094d7a] dark:text-sky-300"
              />

              <p>
                Only access and manage academic records assigned
                to your instructor account.
              </p>
            </div>

          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
          Eagles-Uni · Instructor Portal
        </footer>

      </div>
    </main>
  );
}
