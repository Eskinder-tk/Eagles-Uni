"use server";

import RegisterComponet from "@/app/Components/RegisterComponent";
import { academicYears } from "@/db/schema";
import { db } from "@/db";

const academicYearss = await db.select().from(academicYears)



export default async function RegistrationPeriodPage() {
  

  return (
    <RegisterComponet academicYears={academicYearss} />
  );
}
