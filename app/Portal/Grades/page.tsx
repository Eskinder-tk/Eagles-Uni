import { and, asc, eq, isNotNull } from "drizzle-orm";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { userCoursesTable } from "@/db/schema";
import { verifySession } from "@/lib/session";

import TranscriptClient, { type TranscriptCourse } from "../../Components/TransciptClient";

export default async function TranscriptPage() {
  // 1. Authenticate the student on the server.
  const session = await verifySession();
  const studentId = session?.account?.id;

  if (!studentId) {
    redirect("/Portal");
  }

  // 2. Get this student's posted grades and the related course details.
  // This relational query requires userCoursesRelations to define `course`
  // and your db instance to be initialized with the schema object.
  const enrollments = await db.query.userCoursesTable.findMany({
    where: and(
      eq(userCoursesTable.userId, studentId),
      isNotNull(userCoursesTable.grade),
      isNotNull(userCoursesTable.gradePoint)
    ),
    columns: {
      courseId: true,
      academicYear: true,
      semester: true,
      grade: true,
      gradePoint: true,
    },
    with: {
      course: {
        columns: {
          courseCode: true,
          name: true,
          creditHour: true,
        },
      },
    },
    orderBy: [
      asc(userCoursesTable.academicYear),
      asc(userCoursesTable.semester),
    ],
  });

  // 3. Convert database rows into the serializable shape required by the UI.
  // Update this threshold to match Eagles-Uni's official pass/fail policy.
  const PASSING_GRADE_POINT = 2.0;

  const transcriptData: TranscriptCourse[] = enrollments.flatMap(
    (enrollment) => {
      // Ignore records with incomplete grade data or an invalid semester.
      if (
        !enrollment.course ||
        enrollment.grade === null ||
        enrollment.gradePoint === null ||
        (enrollment.semester !== 1 && enrollment.semester !== 2)
      ) {
        return [];
      }

      return [
        {
          id: `${enrollment.courseId}-${enrollment.academicYear}-${enrollment.semester}`,
          academicYear: enrollment.academicYear,
          semester: enrollment.semester,
          courseCode: enrollment.course.courseCode,
          courseTitle: enrollment.course.name,
          creditHours: enrollment.course.creditHour,
          grade: enrollment.grade,
          gradePoint: enrollment.gradePoint,
          result:
            enrollment.gradePoint >= PASSING_GRADE_POINT
              ? "Passed"
              : "Failed",
        },
      ];
    }
  );

  // 4. The client component handles filtering, grouping, GPA display,
  //    semester/year switching, and printing.
  return <TranscriptClient transcriptData={transcriptData} />;
}
