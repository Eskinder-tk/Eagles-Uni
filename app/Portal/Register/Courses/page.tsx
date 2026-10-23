import { Suspense } from "react";
import { and, eq } from 'drizzle-orm';
import { verifySession } from '@/lib/session';
import {coursesTable , userCoursesTable} from "@/db/schema";
import { db } from "@/db";
import CourseRegistrationContent from "../../../Components/CourseRegistrationContent"


// DEMO DATA:
// Replace this with courses fetched from your database.
// Filter by the student's year and the selected semester on the server.



export default async function CourseRegistrationPage() {

  const auth = await verifySession()
    if (auth?.role != "user") {
        return (
            <div className="flex justify-center mt-30">
                <h1>Unauthorized!</h1>
            </div>
        )
    }

    const userCourses = await db.query.userCoursesTable.findMany();

    const studentYear = auth?.account.year;

    const academicSchedule = await db.query.academicSchedule.findMany()

    const availableCourses = await db.select().from(coursesTable).where(
      and(
        eq(coursesTable.year, studentYear),
        eq(coursesTable.semester, academicSchedule[0]?.semester) // Assuming semester 1 for this example
      )
    );
    

  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 p-8 dark:bg-slate-900">
          <div className="mx-auto max-w-7xl animate-pulse">
            <div className="h-8 w-64 rounded-lg bg-slate-200 dark:bg-slate-700" />
            <div className="mt-6 h-48 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            <div className="mt-6 h-96 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          </div>
        </main>
      }
    >
      <CourseRegistrationContent courses={availableCourses} acadamicYear={academicSchedule[0]?.academicYear} semester={academicSchedule[0]?.semester ?? 1} studentYear={studentYear} userCourses={userCourses} />
    </Suspense>
  );
}
