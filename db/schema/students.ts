import {
  pgTable,
 
  varchar,
  integer,
  text,
  
  pgSequence,
  serial,
  
} from "drizzle-orm/pg-core";
import { sql, relations } from "drizzle-orm";
import {userCoursesTable} from "./studentCourses"

export const userIdSequence = pgSequence("user_id_sequence");

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  userCode: varchar("user_code", { length: 14 })
    .notNull()
    .unique()
    .default(
      sql`'EUU/' || lpad(nextval('user_id_sequence')::text, 6, '0') || '/' || to_char(current_date, 'YY')`
    ),
  name: varchar("name", { length: 255 }).notNull(),
  age: integer("age").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 30 }),
  profileUrl: varchar("profile_url", { length: 500 }),
  year: integer("year").notNull(),
  passwordHash: text("password_hash").notNull(),
});

export const usersRelations = relations(
  usersTable,
  ({ many }) => ({
    userCourses: many(userCoursesTable),
  })
);