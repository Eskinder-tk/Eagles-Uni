import {
  pgTable,
  uuid,
  varchar,
  integer,
  text,
  timestamp,
  pgEnum,
  
} from "drizzle-orm/pg-core";


export const admissionStatusEnum = pgEnum("admission_status", [
  "pending",
  "under_review",
  "accepted",
  "rejected",
]);

// Admissions Table
export const admissionsTable = pgTable("admissions", {
  id: uuid().defaultRandom().primaryKey(),
  admissionId: uuid().defaultRandom().notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  age: integer().notNull(),
  phone: varchar({ length: 30 }).notNull(),
  imageUrl: text().notNull(),
  status: admissionStatusEnum().notNull().default("pending"),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});