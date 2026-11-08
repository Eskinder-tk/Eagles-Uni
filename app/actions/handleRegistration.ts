"use server";


import { db } from "@/db";
import {  usersTable, userCoursesTable, studentEnrollmentTable, studentPeriodEligibility, academicYears } from "@/db/schema/index";
import { eq, and} from "drizzle-orm";



type academicYear = {
 id: number;
 name: string;
 status: "Completed" | "Active";
}

type props = {
  studentId: number;
  selectedCourses: string[];
  academicYear: academicYear;
  semester: number;
}

export async function handleRegistration ({studentId, academicYear, semester ,selectedCourses}: props ) {

  let eligible = null

  const alreadyRegistered = await db.select().from(studentEnrollmentTable).where
                                                                            (and( eq(studentEnrollmentTable.userId, studentId), 
                                                                                  eq(studentEnrollmentTable.academicYear, academicYear.name), 
                                                                                  eq(studentEnrollmentTable.semester, semester) )).
                                                                                  limit(1);

  const student = await db.select().from(usersTable).where(eq(usersTable.id, studentId)).limit(1);
  

  if(student[0].year === 1 && semester === 1) {
    eligible = "eligible"
  }
  
  if (student[0].year === 1 && semester === 2) {

    const eligiblity = await db.select().from(studentPeriodEligibility).where(and (
                                                                                    eq(studentPeriodEligibility.userId, studentId),
                                                                                    eq(studentPeriodEligibility.academicYear, academicYear.name),
                                                                                    eq(studentPeriodEligibility.semester, semester - 1)
                                                                                  ))
                                                                                  .limit(1);

    eligible = eligiblity[0]?.status || undefined

  }

  if (student[0].year > 1 && semester === 1 ) {
    const previousAcademicYear = await db.select().from(academicYears).where(eq( academicYears.id ,academicYear.id - 1) )

    const eligiblity = await db.select().from(studentPeriodEligibility).where(and (
                                                                                    eq(studentPeriodEligibility.userId, studentId),
                                                                                    eq(studentPeriodEligibility.academicYear, previousAcademicYear[0].name),
                                                                                    eq(studentPeriodEligibility.semester, semester + 1)
                                                                                  ))
                                                                                  .limit(1);

    eligible = eligiblity[0]?.status || undefined
  }

  if (student[0].year > 1 && semester === 2 ) {
    
    const eligiblity = await db.select().from(studentPeriodEligibility).where(and (
                                                                                    eq(studentPeriodEligibility.userId, studentId),
                                                                                    eq(studentPeriodEligibility.academicYear, academicYear.name),
                                                                                    eq(studentPeriodEligibility.semester, semester - 1)
                                                                                  ))
                                                                                  .limit(1);

    eligible = eligiblity[0]?.status || undefined
  }

  if (alreadyRegistered.length > 0) {
    return {
      success: false,
      message: "You have already registered for this acadamic year semester."
    }
  }
  
  if (selectedCourses.length < 1) {
    return {
      success: false,
      message: "You must select at least one course to continue."
    }
  }

  if (eligible !== "eligible" || !eligible) {
    return {
      success: false,
      message: "You are not eligible to take this semester's courses."
    }
  }

  try {

    await db.insert(studentEnrollmentTable).values({userId: studentId, academicYear: academicYear.name, semester: semester})

    await db.insert(userCoursesTable).values(
        selectedCourses.map((courseId) => ({
          userId: studentId, // Replace with the actual user ID
          courseId: parseInt(courseId),
          semester: semester,
          academicYear: academicYear.name,
          grade: null,
          gradePoint: null
        }))
      )

      return {
        success: true,
        message: "Successfully Completed Registration."
      }
    
  } catch (e) {
    return {
      success: false,
      message: "Something went wrong :/"
    }
  }

  

}