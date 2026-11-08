import {
  pgTable,
  
  integer,
  text,
  timestamp,
 
} from "drizzle-orm/pg-core";

import { usersTable } from "./students";
import { instructors } from "./instructors";

export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => usersTable.id, { onDelete: 'cascade' }),
  instructorId: integer('instructor_id').references(() => instructors.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});