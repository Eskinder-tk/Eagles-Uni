CREATE TABLE "academic_years" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(7) NOT NULL,
	"status" varchar(20) DEFAULT 'upcoming' NOT NULL,
	CONSTRAINT "academic_years_name_unique" UNIQUE("name")
);
--> statement-breakpoint
DROP TABLE "academic_schedule" CASCADE;