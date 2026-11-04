import { asc, desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { userCoursesTable } from "@/db/schema";
import { verifySession } from "@/lib/session";

import EnrolledCoursesClient, {
  type EnrolledCourse,
} from "../../Components/EnrolledCoursesClient";

export default async function EnrolledCoursesPage() {
  // Authenticate the student on the server. Never accept a student ID
  // from the URL or from client-side form data for this query.
  const session = await verifySession();
  const studentId = session?.account?.id;

  if (!studentId) {
    redirect("/login");
  }

  // Fetch every enrollment belonging to the authenticated student,
  // including the related course details. Do not filter out NULL grades:
  // a newly enrolled course normally has no grade yet.
  const enrollments = await db.query.userCoursesTable.findMany({
    where: eq(userCoursesTable.userId, studentId),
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
      desc(userCoursesTable.academicYear),
      asc(userCoursesTable.semester),
    ],
  });

  // Convert Drizzle results into plain, serializable props for the client.
  const enrolledCourses: EnrolledCourse[] = enrollments.flatMap(
    (enrollment) => {
      if (!enrollment.course) return [];

      return [
        {
          id: `${enrollment.courseId}-${enrollment.academicYear}-${enrollment.semester}`,
          courseId: enrollment.courseId,
          academicYear: enrollment.academicYear,
          semester: enrollment.semester,
          courseCode: enrollment.course.courseCode,
          courseTitle: enrollment.course.name,
          creditHours: enrollment.course.creditHour,
          grade: enrollment.grade,
          gradePoint: enrollment.gradePoint,
        },
      ];
    }
  );

  return <EnrolledCoursesClient courses={enrolledCourses} />;
}
