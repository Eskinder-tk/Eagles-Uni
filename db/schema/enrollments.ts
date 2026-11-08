import {
  pgTable,
 
  varchar,
  integer,
  text,
  
  pgEnum,
  
  serial,
  
  unique,
 
} from "drizzle-orm/pg-core";

import { usersTable } from "./students";




export const studentEnrollmentTable = pgTable('student_enrollment_table', {
  userId: integer('user_id').references(() => usersTable.id).notNull(),
  academicYear: text('academic_year').notNull(),
  semester: integer('semester').notNull(),
},
  (table) => [
    unique().on(
      table.userId,
      table.academicYear,
      table.semester
    ),
  ]  
)

export const periodEligibilityStatus = pgEnum(
  "period_eligibility_status",
  ["Undetermined", "eligible", "blocked"]
);

export const studentPeriodEligibility = pgTable(
  "student_period_eligibility",
  {
    id: serial("id").primaryKey(),

    userId: integer("user_id")
      .notNull()
      .references(() => usersTable.id, {
        onDelete: "cascade",
      }),

    academicYear: varchar("academic_year", {
      length: 7,
    }).notNull(),

    semester: integer("semester").notNull(),

    status: periodEligibilityStatus("status")
      .notNull()
      .default("Undetermined"),
  },
  (table) => [
    unique().on(
      table.userId,
      table.academicYear,
      table.semester
    ),
  ]
);