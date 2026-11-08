import {
  pgTable,
 
  varchar,
  integer,
  text,
 
  primaryKey,
  
  numeric,
} from "drizzle-orm/pg-core";
import {  relations } from "drizzle-orm";
import { usersTable } from "./students";
import { coursesTable } from "./courses";

export const userCoursesTable = pgTable(
  "user_courses",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => usersTable.id),

    courseId: integer("course_id")
      .notNull()
      .references(() => coursesTable.id),

    semester: integer("semester").notNull(),

    academicYear: text("academic_year").notNull(),

    grade: varchar("grade", { length: 2 }),

    gradePoint: numeric("grade_point", {
      precision: 3,
      scale: 2,
      mode: "number",
    }),
  },
  (table) => [
    primaryKey({
      columns: [
        table.userId,
        table.courseId,
        table.semester,
        table.academicYear,
      ],
    }),
  ]
);


export const userCoursesRelations = relations(
  userCoursesTable,
  ({ one }) => ({
    user: one(usersTable, {
      fields: [userCoursesTable.userId],
      references: [usersTable.id],
    }),
    course: one(coursesTable, {
      fields: [userCoursesTable.courseId],
      references: [coursesTable.id],
    }),
  })
);