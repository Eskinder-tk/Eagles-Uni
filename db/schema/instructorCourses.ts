import {
  pgTable,
  
  integer,
  
  primaryKey,
  
} from "drizzle-orm/pg-core";

import {  relations } from "drizzle-orm";
import { instructors } from "./instructors";
import { coursesTable} from "./courses"

export const instructorCourses = pgTable(
  "instructor_courses",
  {
    instructorId: integer("instructor_id")
      .notNull()
      .references(() => instructors.id),
    courseId: integer("course_id")
      .notNull()
      .references(() => coursesTable.id),
  },
  (table) => [
    primaryKey({
      columns: [table.instructorId, table.courseId],
    }),
  ]
);

export const instructorCoursesRelations = relations(
  instructorCourses,
  ({ one }) => ({
    instructor: one(instructors, {
      fields: [instructorCourses.instructorId],
      references: [instructors.id],
    }),
    course: one(coursesTable, {
      fields: [instructorCourses.courseId],
      references: [coursesTable.id],
    }),
  })
);

