CREATE TABLE "student_enrollment_table" (
	"user_id" integer NOT NULL,
	"academic_year" text NOT NULL,
	"semester" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "student_enrollment_table" ADD CONSTRAINT "student_enrollment_table_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;