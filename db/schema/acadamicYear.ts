import {
  pgTable,
  
  varchar,
  
  pgEnum,
  
  serial,
  
} from "drizzle-orm/pg-core";


export const acadamicYearStatus = pgEnum(
  "acadamic_year_status",
  ["Completed", "Active", ]
);


export const academicYears = pgTable("academic_years", {
  id: serial("id").primaryKey(),

  name: varchar("name", {
    length: 7,
  }).notNull().unique(), // "2026/27"

  status: acadamicYearStatus('status').notNull(),
});