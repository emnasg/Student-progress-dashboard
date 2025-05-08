-- AlterTable
ALTER TABLE "Course_Student" ADD COLUMN "absence_count" INTEGER DEFAULT 0;
ALTER TABLE "Course_Student" ADD COLUMN "approved_absence_count" INTEGER DEFAULT 0;
ALTER TABLE "Course_Student" ADD COLUMN "cancelled_count" INTEGER DEFAULT 0;
ALTER TABLE "Course_Student" ADD COLUMN "original_percentage_attendance" REAL DEFAULT 0;
ALTER TABLE "Course_Student" ADD COLUMN "percentage_attendance" REAL DEFAULT 0;
ALTER TABLE "Course_Student" ADD COLUMN "present_count" INTEGER DEFAULT 0;
ALTER TABLE "Course_Student" ADD COLUMN "storm_day_count" INTEGER DEFAULT 0;
