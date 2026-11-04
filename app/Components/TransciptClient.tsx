
"use client";

import { useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  GraduationCap,
  ChevronDown,
  Printer,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";

export type TranscriptCourse = {
  id: string;
  academicYear: string;
  semester: 1 | 2;
  courseCode: string;
  courseTitle: string;
  creditHours: number;
  grade: string;
  gradePoint: number;
  result: "Passed" | "Failed";
};

// Calculate weighted GPA.
function calculateGPA(courses: TranscriptCourse[]) {
  const totalCredits = courses.reduce(
    (sum, course) => sum + course.creditHours,
    0
  );

  if (totalCredits === 0) return 0;

  const totalQualityPoints = courses.reduce(
    (sum, course) =>
      sum + course.creditHours * course.gradePoint,
    0
  );

  return totalQualityPoints / totalCredits;
}

// Calculate earned credits.
function calculateEarnedCredits(courses: TranscriptCourse[]) {
  return courses
    .filter((course) => course.result === "Passed")
    .reduce((sum, course) => sum + course.creditHours, 0);
}

// Reusable transcript table.
function TranscriptTable({
  courses,
}: {
  courses: TranscriptCourse[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:text-slate-400">
            <th className="px-4 py-4 font-semibold">Course code</th>
            <th className="px-4 py-4 font-semibold">Course title</th>
            <th className="px-4 py-4 text-center font-semibold">
              Credits
            </th>
            <th className="px-4 py-4 text-center font-semibold">
              Grade
            </th>
            <th className="px-4 py-4 text-center font-semibold">
              Grade point
            </th>
            <th className="px-4 py-4 text-center font-semibold">
              Result
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
          {courses.map((course) => (
            <tr
              key={course.id}
              className="transition hover:bg-slate-50 dark:hover:bg-slate-700/40"
            >
              <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-[#094d7a] dark:text-sky-300">
                {course.courseCode}
              </td>

              <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                {course.courseTitle}
              </td>

              <td className="px-4 py-4 text-center text-sm text-slate-600 dark:text-slate-300">
                {course.creditHours}
              </td>

              <td className="px-4 py-4 text-center text-sm font-bold text-slate-900 dark:text-white">
                {course.grade}
              </td>

              <td className="px-4 py-4 text-center text-sm text-slate-600 dark:text-slate-300">
                {course.gradePoint.toFixed(2)}
              </td>

              <td className="px-4 py-4 text-center">
                <span
                  className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    course.result === "Passed"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                  }`}
                >
                  {course.result}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function TranscriptClient({
  transcriptData,
}: {
  transcriptData: TranscriptCourse[];
}) {
  // Derive distinct academic years from the server-provided transcript.
  const academicYears = [
    ...new Set(transcriptData.map((course) => course.academicYear)),
  ].sort((a, b) => b.localeCompare(a));

  const [viewMode, setViewMode] = useState<
    "academic-year" | "semester"
  >("academic-year");

  const [selectedAcademicYear, setSelectedAcademicYear] =
    useState("all");

  const [selectedSemester, setSelectedSemester] =
    useState<"1" | "2">("1");

  // Overall transcript statistics.
  const cumulativeGPA = calculateGPA(transcriptData);
  const totalEarnedCredits = calculateEarnedCredits(transcriptData);

  // Apply academic-year filter.
  const filteredCourses = useMemo(() => {
    return transcriptData.filter(
      (course) =>
        selectedAcademicYear === "all" ||
        course.academicYear === selectedAcademicYear
    );
  }, [selectedAcademicYear]);

  
  // Group courses by academic year and semester.
  const academicYearGroups = useMemo(() => {
    return academicYears
      .filter(
        (year) =>
          selectedAcademicYear === "all" ||
          year === selectedAcademicYear
      )
      .map((year) => {
        const yearCourses = filteredCourses.filter(
          (course) => course.academicYear === year
        );

        const semesters = ([1, 2] as const)
          .map((semester) => {
            const courses = yearCourses.filter(
              (course) => course.semester === semester
            );

            return {
              semester,
              courses,
              gpa: calculateGPA(courses),
              credits: calculateEarnedCredits(courses),
            };
          })
          .filter((semester) => semester.courses.length > 0);

        return {
          academicYear: year,
          semesters,
          gpa: calculateGPA(yearCourses),
          credits: calculateEarnedCredits(yearCourses),
        };
      });
  }, [filteredCourses, selectedAcademicYear]);

  // Get courses for a specific semester.
  const selectedSemesterCourses = transcriptData.filter(
    (course) =>
      course.academicYear === selectedAcademicYear &&
      course.semester === Number(selectedSemester)
  );

  const hasSemesterRecords = selectedSemesterCourses.length > 0;

  return (
    <main className="min-h-screen px-4 py-8 text-slate-900 transition-colors duration-200 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page heading */}
        <header className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-[#094d7a] dark:bg-sky-950 dark:text-sky-300">
            <GraduationCap size={26} />
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#094d7a] dark:text-sky-300">
            Eagles-Uni / Academic records
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Academic transcript
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
            View your academic performance, course grades, earned
            credit hours, and GPA throughout your academic journey.
          </p>
        </header>

        {/* Overall statistics */}
        <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#094d7a] dark:bg-sky-950 dark:text-sky-300">
              <Award size={21} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Cumulative GPA
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {cumulativeGPA.toFixed(2)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 size={21} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Credits earned
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {totalEarnedCredits}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              <BookOpen size={21} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Courses recorded
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {transcriptData.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <CalendarDays size={21} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Academic years
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {academicYears.length}
            </p>
          </div>
        </section>

        {/* Transcript content */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">

          {/* Toolbar */}
          <div className="flex flex-col gap-5 border-b border-slate-100 p-5 dark:border-slate-700 sm:p-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Your academic results
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Organize your transcript by academic year or semester.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* View mode */}
              <div className="flex w-fit rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setViewMode("academic-year")}
                  aria-pressed={viewMode === "academic-year"}
                  className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                    viewMode === "academic-year"
                      ? "bg-white text-[#094d7a] shadow-sm dark:bg-slate-700 dark:text-sky-300"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Academic year
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setViewMode("semester");
                    if (selectedAcademicYear === "all") {
                      setSelectedAcademicYear(academicYears[0] ?? "");
                    }
                  }}
                  aria-pressed={viewMode === "semester"}
                  className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                    viewMode === "semester"
                      ? "bg-white text-[#094d7a] shadow-sm dark:bg-slate-700 dark:text-sky-300"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Per semester
                </button>
              </div>

              {/* Academic year filter */}
              <div className="flex flex-wrap gap-3">
                <div className="relative">
                  <select
                    value={
                      viewMode === "semester" && selectedAcademicYear === "all"
                        ? academicYears[0] ?? ""
                        : selectedAcademicYear
                    }
                    onChange={(event) =>
                      setSelectedAcademicYear(event.target.value)
                    }
                    aria-label="Select academic year"
                    className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-[#094d7a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-sky-400"
                  >
                    {viewMode === "academic-year" && (
                      <option value="all">All academic years</option>
                    )}
                    {academicYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>

                {viewMode === "semester" && (
                  <div className="relative">
                    <select
                      value={selectedSemester}
                      onChange={(event) =>
                        setSelectedSemester(
                          event.target.value as "1" | "2"
                        )
                      }
                      aria-label="Select semester"
                      className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-[#094d7a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-sky-400"
                    >
                      <option value="1">Semester 1</option>
                      <option value="2">Semester 2</option>
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <Printer size={17} />
                  <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            </div>
          </div>

          {/* Academic year view */}
          {viewMode === "academic-year" && (
            <div className="space-y-7 p-5 sm:p-6">
              {academicYearGroups.length > 0 ? (
                academicYearGroups.map((year) => (
                  <div
                    key={year.academicYear}
                    className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700"
                  >
                    {/* Year heading */}
                    <div className="flex flex-col gap-4 bg-slate-50 p-5 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-[#094d7a] dark:bg-sky-950 dark:text-sky-300">
                          <CalendarDays size={22} />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            Academic year {year.academicYear}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {year.semesters.length} semester(s) with recorded results
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-5">
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Year GPA
                          </p>
                          <p className="mt-1 text-xl font-bold text-[#094d7a] dark:text-sky-300">
                            {year.gpa.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Credits earned
                          </p>
                          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                            {year.credits}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Semesters */}
                    <div className="space-y-6 p-4 sm:p-5">
                      {year.semesters.map((semester) => (
                        <div
                          key={semester.semester}
                          className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 dark:border-slate-700 dark:bg-slate-800">
                            <h4 className="font-semibold text-slate-900 dark:text-white">
                              Semester {semester.semester}
                            </h4>

                            <div className="flex flex-wrap gap-4 text-xs">
                              <span className="text-slate-500 dark:text-slate-400">
                                GPA:{" "}
                                <strong className="text-[#094d7a] dark:text-sky-300">
                                  {semester.gpa.toFixed(2)}
                                </strong>
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                Credits:{" "}
                                <strong className="text-slate-800 dark:text-white">
                                  {semester.credits}
                                </strong>
                              </span>
                            </div>
                          </div>

                          <TranscriptTable courses={semester.courses} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center">
                  <BookOpen
                    size={32}
                    className="mx-auto mb-3 text-slate-400"
                  />
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    No academic records found
                  </h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    No grades are available for this academic year.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Semester view */}
          {viewMode === "semester" && (
            <div className="p-5 sm:p-6">
              {hasSemesterRecords ? (
                <>
                  {/* Semester summary */}
                  <div className="mb-6 rounded-2xl bg-blue-50 p-5 dark:bg-sky-950/50 sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#094d7a] dark:text-sky-300">
                          Academic transcript
                        </p>
                        <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                          {selectedAcademicYear} - Semester{" "}
                          {selectedSemester}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                          Individual course results for this semester.
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Semester GPA
                        </p>
                        <p className="mt-1 text-3xl font-bold text-[#094d7a] dark:text-sky-300">
                          {calculateGPA(selectedSemesterCourses).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Semester statistics */}
                  <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Courses taken
                      </p>
                      <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                        {selectedSemesterCourses.length}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Credits earned
                      </p>
                      <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                        {calculateEarnedCredits(selectedSemesterCourses)}
                      </p>
                    </div>

                    <div className="col-span-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700 sm:col-span-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Total attempted credits
                      </p>
                      <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                        {selectedSemesterCourses.reduce(
                          (sum, course) => sum + course.creditHours,
                          0
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Semester transcript table */}
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-700">
                      <h4 className="font-semibold text-slate-900 dark:text-white">
                        Course results
                      </h4>
                    </div>
                    <TranscriptTable courses={selectedSemesterCourses} />
                  </div>
                </>
              ) : (
                <div className="py-16 text-center">
                  <BookOpen
                    size={32}
                    className="mx-auto mb-3 text-slate-400"
                  />
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    No semester records found
                  </h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    There are no recorded grades for this semester.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Footer note */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <TrendingUp
            size={19}
            className="mt-0.5 shrink-0 text-[#094d7a] dark:text-sky-300"
          />
          <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
            Your transcript displays your recorded academic results.
            GPA and earned credit calculations are based on the
            university grading and academic policies.
          </p>
        </div>

        <footer className="mt-8 border-t border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
          Eagles-Uni · Student Academic Portal
        </footer>
      </div>
    </main>
  );
}
