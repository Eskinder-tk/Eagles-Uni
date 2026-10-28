CREATE TYPE "public"."acadamic_year_status" AS ENUM('Completed', 'Active');--> statement-breakpoint
ALTER TABLE "academic_years" ALTER COLUMN "status" SET DATA TYPE "public"."acadamic_year_status" USING "status"::"public"."acadamic_year_status";--> statement-breakpoint
ALTER TABLE "academic_years" ALTER COLUMN "status" DROP DEFAULT;