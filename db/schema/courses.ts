import {
  pgTable,
  
  integer,
  text,
  
  serial,
  
} from "drizzle-orm/pg-core";
import {  relations } from "drizzle-orm";
import {userCoursesTable} from "./studentCourses"
import {instructorCourses} from "./instructorCourses";

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey().notNull(),
  courseCode: text("course_code").notNull().unique(),
  name: text("name").notNull(),
  creditHour: integer("credit_hour").notNull(),
  year: integer("year").notNull(),
  semester: integer("semester").notNull(),
  type: text("type").notNull()
});

export const coursesRelations = relations(
  coursesTable,
  ({ many }) => ({
    userCourses: many(userCoursesTable),
    instructorCourses: many(instructorCourses),
  })
);