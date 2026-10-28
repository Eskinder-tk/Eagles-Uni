
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { db } from "@/db";
import {
  coursesTable,
  userCoursesTable,
  usersTable,
  academicYears
} from "@/db/schema";

import { verifySession, deleteSession } from "@/lib/session";
import CourseRegistrationClient from "../../../Components/CourseRegistrationContent";

type PageProps = {
  searchParams: Promise<{
    academicYearId?: string;
    semester?: string;
  }>;
};

export default async function CourseRegistrationPage({
  searchParams,
}: PageProps) {
  // 1. Read the selected period from the URL.
  const params = await searchParams;

  const academicYearId = Number(params.academicYearId);
  const semester = Number(params.semester);

  if (
    !Number.isSafeInteger(academicYearId) ||
    ![1, 2].includes(semester)
  ) {
    redirect("/Portal/Register");
  }

  // 2. Get the authenticated student.
  const session = await verifySession();
  const studentId = session?.account?.id;

  if (!studentId) {
    redirect("/Portal");
  }

  const [student] = await db
    .select({
      id: usersTable.id,
      year: usersTable.year,
    })
    .from(usersTable)
    .where(eq(usersTable.id, studentId))
    .limit(1);

  if (!student) {
    await deleteSession();
    redirect("/Portal");
  }

  // 3. Resolve the selected academic-year record.
  const [academicYear] = await db
    .select()
    .from(academicYears)
    .where(eq(academicYears.id, academicYearId))
    .limit(1);

  if (!academicYear) {
    redirect("/Portal/Register/Courses");
  }
  if (academicYear.status !== "Active") {
    redirect("/Portal/Register/Courses");
  }


  // 4. Look for this student's existing enrollments
  //    for this exact academic year and semester.
  const rows = await db
    .select({
      id: coursesTable.id,
      courseCode: coursesTable.courseCode,
      name: coursesTable.name,
      creditHour: coursesTable.creditHour,
      type: coursesTable.type,
    })
    .from(userCoursesTable)
    .innerJoin(
      coursesTable,
      eq(userCoursesTable.courseId, coursesTable.id)
    )
    .where(
      and(
        eq(userCoursesTable.userId, student.id),
        eq(userCoursesTable.academicYear, academicYear.name),
        eq(userCoursesTable.semester, semester)
      )
    );

  // Ensure course IDs match the client component's string IDs.
  const registeredCourses = rows.map((course) => ({
    ...course,
    id: String(course.id),
  }));

  // 5. If registrations exist, display them.
  //    Do not show the fresh course-selection form.
  if (registeredCourses.length > 0) {
    return (
      <CourseRegistrationClient
        acadamicYear={academicYear}
        semester={semester}
        student={student}
        registeredCourses={registeredCourses}
        availableCourses={[]}
      />
    );
  }

  // 6. No registration exists for this period.
  //    Load the courses the student can select.
  const courseRows = await db
    .select({
      id: coursesTable.id,
      courseCode: coursesTable.courseCode,
      name: coursesTable.name,
      creditHour: coursesTable.creditHour,
      year: coursesTable.year,
      semester: coursesTable.semester,
      type: coursesTable.type,
    })
    .from(coursesTable)
    .where(
      and(
        eq(coursesTable.year, student.year),
        eq(coursesTable.semester, semester)
      )
    );

  const availableCourses = courseRows.map((course) => ({
    ...course,
    id: course.id,
  }));

  return (
    <CourseRegistrationClient
      acadamicYear={academicYear}
      semester={semester}
      student={student}
      registeredCourses={[]}
      availableCourses={availableCourses}
    />
  );
}
