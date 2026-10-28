CREATE TYPE "public"."period_eligibility_status" AS ENUM('Undetermined', 'eligible', 'blocked');--> statement-breakpoint
CREATE TABLE "student_period_eligibility" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"academic_year" varchar(7) NOT NULL,
	"semester" integer NOT NULL,
	"status" "period_eligibility_status" DEFAULT 'Undetermined' NOT NULL,
	CONSTRAINT "student_period_eligibility_user_id_academic_year_semester_unique" UNIQUE("user_id","academic_year","semester")
);
--> statement-breakpoint
ALTER TABLE "student_period_eligibility" ADD CONSTRAINT "student_period_eligibility_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_enrollment_table" ADD CONSTRAINT "student_enrollment_table_user_id_academic_year_semester_unique" UNIQUE("user_id","academic_year","semester");