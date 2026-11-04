"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  GraduationCap,
  Search,
  X,
} from "lucide-react";

export type EnrolledCourse = {
  id: string;
  courseId: number;
  academicYear: string;
  semester: number;
  courseCode: string;
  courseTitle: string;
  creditHours: number;
  grade: string | null;
  gradePoint: number | null;
};

type Props = {
  courses: EnrolledCourse[];
};

export default function EnrolledCoursesClient({ courses }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("all");
  const [selectedSemester, setSelectedSemester] = useState("all");

  // Build filter options from this student's actual enrollment records.
  const academicYears = useMemo(
    () =>
      [...new Set(courses.map((course) => course.academicYear))].sort(
        (a, b) => b.localeCompare(a)
      ),
    [courses]
  );

  const semesters = useMemo(
    () =>
      [...new Set(courses.map((course) => course.semester))].sort(
        (a, b) => a - b
      ),
    [courses]
  );

  // These are derived values, not separate state. They always stay
  // synchronized with the server-provided enrollments.
  const coursesWithGrades = courses.filter((course) => course.grade !== null);
  const coursesAwaitingGrades = courses.filter((course) => course.grade === null);
  const totalCredits = courses.reduce(
    (total, course) => total + course.creditHours,
    0
  );

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesYear =
        selectedAcademicYear === "all" ||
        course.academicYear === selectedAcademicYear;

      const matchesSemester =
        selectedSemester === "all" ||
        course.semester === Number(selectedSemester);

      const matchesSearch =
        !query ||
        course.courseCode.toLowerCase().includes(query) ||
        course.courseTitle.toLowerCase().includes(query);

      return matchesYear && matchesSemester && matchesSearch;
    });
  }, [courses, searchQuery, selectedAcademicYear, selectedSemester]);

  // Group the filtered courses by academic year and semester.
  const courseGroups = useMemo(() => {
    const groups = new Map<string, Map<number, EnrolledCourse[]>>();

    for (const course of filteredCourses) {
      if (!groups.has(course.academicYear)) {
        groups.set(course.academicYear, new Map());
      }

      const semesterGroups = groups.get(course.academicYear)!;
      if (!semesterGroups.has(course.semester)) {
        semesterGroups.set(course.semester, []);
      }

      semesterGroups.get(course.semester)!.push(course);
    }

    return [...groups.entries()].map(([academicYear, semesterGroups]) => ({
      academicYear,
      semesters: [...semesterGroups.entries()]
        .sort(([a], [b]) => a - b)
        .map(([semester, semesterCourses]) => ({
          semester,
          courses: semesterCourses,
        })),
    }));
  }, [filteredCourses]);

  function clearFilters() {
    setSearchQuery("");
    setSelectedAcademicYear("all");
    setSelectedSemester("all");
  }

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedAcademicYear !== "all" ||
    selectedSemester !== "all";

  return (
    <main className="min-h-screen px-4 py-8 text-slate-900 transition-colors duration-200 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <header className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-[#094d7a] dark:bg-sky-950 dark:text-sky-300">
            <GraduationCap size={26} />
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#094d7a] dark:text-sky-300">
            Eagles-Uni / Academics
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            My enrolled courses
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
            View the courses you have registered for, organized by academic
            year and semester. You can also check their credit hours and posted
            grades.
          </p>
        </header>

        {/* Overview cards */}
        <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            icon={<BookOpen size={21} />}
            label="Enrolled courses"
            value={courses.length}
            tone="blue"
          />
          <StatCard
            icon={<CheckCircle2 size={21} />}
            label="Grades posted"
            value={coursesWithGrades.length}
            tone="green"
          />
          <StatCard
            icon={<Clock3 size={21} />}
            label="Awaiting grades"
            value={coursesAwaitingGrades.length}
            tone="amber"
          />
          <StatCard
            icon={<Award size={21} />}
            label="Credits enrolled"
            value={totalCredits}
            tone="violet"
          />
        </section>

        {/* Course list and filters */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="border-b border-slate-100 p-5 dark:border-slate-700 sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Your courses
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {filteredCourses.length} of {courses.length} enrolled courses
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_190px_170px]">
              {/* Search */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by course code or title..."
                  aria-label="Search enrolled courses"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#094d7a] focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-950"
                />
              </div>

              {/* Academic year filter */}
              <select
                value={selectedAcademicYear}
                onChange={(event) => setSelectedAcademicYear(event.target.value)}
                aria-label="Filter by academic year"
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#094d7a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-sky-400"
              >
                <option value="all">All academic years</option>
                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              {/* Semester filter */}
              <select
                value={selectedSemester}
                onChange={(event) => setSelectedSemester(event.target.value)}
                aria-label="Filter by semester"
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#094d7a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-sky-400"
              >
                <option value="all">All semesters</option>
                {semesters.map((semester) => (
                  <option key={semester} value={semester}>
                    Semester {semester}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#094d7a] dark:text-slate-400 dark:hover:text-sky-300"
                >
                  <X size={14} />
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Enrollments grouped by academic year and semester */}
          <div className="space-y-7 p-5 sm:p-6">
            {courseGroups.length > 0 ? (
              courseGroups.map((yearGroup) => (
                <section key={yearGroup.academicYear}>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-[#094d7a] dark:bg-sky-950 dark:text-sky-300">
                        <CalendarDays size={20} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          Academic year {yearGroup.academicYear}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {yearGroup.semesters.reduce(
                            (total, semester) => total + semester.courses.length,
                            0
                          )}{" "}
                          enrolled courses
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {yearGroup.semesters.map((semesterGroup) => (
                      <div
                        key={`${yearGroup.academicYear}-${semesterGroup.semester}`}
                        className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
                      >
                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-700">
                          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Semester {semesterGroup.semester}
                          </h4>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {semesterGroup.courses.length} course(s)
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-700">
                          {semesterGroup.courses.map((course) => (
                            <article
                              key={course.id}
                              className="flex flex-col gap-4 p-4 transition hover:bg-slate-50/80 dark:hover:bg-slate-700/30 sm:flex-row sm:items-center sm:p-5"
                            >
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#094d7a] dark:bg-slate-700 dark:text-sky-300">
                                <BookOpen size={21} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold tracking-wide text-[#094d7a] dark:text-sky-300">
                                  {course.courseCode}
                                </p>
                                <h5 className="mt-1 font-semibold text-slate-900 dark:text-white">
                                  {course.courseTitle}
                                </h5>
                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                  {course.creditHours} credit hours
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                                {course.grade !== null ? (
                                  <div className="rounded-lg bg-blue-50 px-3 py-2 text-center dark:bg-sky-950/60">
                                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                      Grade
                                    </p>
                                    <p className="mt-0.5 text-sm font-bold text-[#094d7a] dark:text-sky-300">
                                      {course.grade}
                                    </p>
                                  </div>
                                ) : null}

                                {course.gradePoint !== null ? (
                                  <div className="rounded-lg bg-slate-100 px-3 py-2 text-center dark:bg-slate-700">
                                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                      Grade point
                                    </p>
                                    <p className="mt-0.5 text-sm font-bold text-slate-800 dark:text-slate-100">
                                      {course.gradePoint.toFixed(2)}
                                    </p>
                                  </div>
                                ) : null}

                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${
                                    course.grade !== null
                                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                      : "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                                  }`}
                                >
                                  {course.grade !== null ? (
                                    <CheckCircle2 size={14} />
                                  ) : (
                                    <Clock3 size={14} />
                                  )}
                                  {course.grade !== null
                                    ? "Grade posted"
                                    : "Not graded yet"}
                                </span>
                              </div>
                            </article>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <div className="py-16 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-300">
                  {courses.length === 0 ? (
                    <GraduationCap size={25} />
                  ) : (
                    <Filter size={23} />
                  )}
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {courses.length === 0
                    ? "You have no enrolled courses yet"
                    : "No courses match your filters"}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {courses.length === 0
                    ? "Your registered courses will appear here after you complete course registration."
                    : "Try changing your search or selecting a different academic year or semester."}
                </p>
                {courses.length > 0 && hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-xl bg-[#094d7a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#073b5e] dark:bg-sky-700 dark:hover:bg-sky-600"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        <footer className="mt-8 border-t border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
          Eagles-Uni · Student Academic Portal
        </footer>
      </div>
    </main>
  );
}

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: number;
  tone: "blue" | "green" | "amber" | "violet";
};

function StatCard({ icon, label, value, tone }: StatCardProps) {
  const tones = {
    blue: "bg-blue-50 text-[#094d7a] dark:bg-sky-950 dark:text-sky-300",
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    violet: "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
        {icon}
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}
