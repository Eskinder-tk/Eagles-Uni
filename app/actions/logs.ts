"use server";

import { db } from "@/db";
import { usersTable, instructors } from "@/db/schema/index";
import { eq} from "drizzle-orm";
import bcrypt from "bcrypt";
import { createSession, deleteSession } from '@/lib/session';
import { redirect } from 'next/navigation';


export async function logoutAction() {
  await deleteSession();
  redirect('/');
}


export async function Login (id: string, password: string) {
  if (id.includes("EUI")) {
    const instructor = await db.query.instructors.findFirst({where: eq(instructors.instructorCode, id)})
    if (!instructor) {
      return {
        success: false,
        error: "Invalid Id!"
      }
    }

    const isValid = await bcrypt.compare(password, instructor.passwordHash)

    if (!isValid) {
      return {
        success: false,
        error: "Incorrect Password!"
      }
    }

    await createSession({ role: "instructor", id: instructor.id });

    return {
      success: true,
      instructor: instructor
    }
  }

  if (id.includes("EUU")){
    const student = await db.query.usersTable.findFirst({where: eq(usersTable.userCode, id)})

    if (!student) {
      return {
        success: false,
        error: "Invalid Id!"
      }
    }

    const isValid = await bcrypt.compare(password, student.passwordHash)

    if (!isValid) {
      return {
        success: false,
        error: "Incorrect Password!"
      }
    }
    await createSession({ role: "user", id: student.id });

    return {
      success: true,
      student: student
    }
  }

  return {
    success: false,
    error: "Invalid Id!"
  }

}