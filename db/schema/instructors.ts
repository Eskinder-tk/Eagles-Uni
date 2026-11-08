import {
  pgTable,
  
  varchar,
  
  text,
  
  pgSequence,
  serial,
  
} from "drizzle-orm/pg-core";
import { sql, relations } from "drizzle-orm";
import { instructorCourses } from "./instructorCourses";

export const instructorIdSequence = pgSequence("instructor_id_sequence");

export const instructors = pgTable("instructors", {
  id: serial("id").primaryKey(),
  instructorCode: varchar("instructor_code", { length: 14 })
    .notNull()
    .unique()
    .default(
      // FIXED: typo corrected from 'instuctor_id_sequence' to 'instructor_id_sequence'
      sql`'EUI/' || lpad(nextval('instructor_id_sequence')::text, 6, '0')`
    ),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  profileUrl: varchar("profile_url", { length: 500 }),
  passwordHash: text("password_hash").notNull(),
});

export const instructorRelations = relations(
  instructors,
  ({ many }) => ({
    instructorCourses: many(instructorCourses),
  })
);