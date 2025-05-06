/*
  Warnings:

  - The primary key for the `Student` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Course_Student" (
    "enrollment_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "org_defined_id" TEXT,
    "course_offering_code" TEXT,
    "calculated_final_grade" REAL,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Course_Student_course_offering_code_fkey" FOREIGN KEY ("course_offering_code") REFERENCES "Course_offering" ("course_offering_code") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "Course_Student_org_defined_id_fkey" FOREIGN KEY ("org_defined_id") REFERENCES "Student" ("org_defined_id") ON DELETE NO ACTION ON UPDATE NO ACTION
);
INSERT INTO "new_Course_Student" ("calculated_final_grade", "course_offering_code", "date_added", "enrollment_id", "org_defined_id") SELECT "calculated_final_grade", "course_offering_code", "date_added", "enrollment_id", "org_defined_id" FROM "Course_Student";
DROP TABLE "Course_Student";
ALTER TABLE "new_Course_Student" RENAME TO "Course_Student";
CREATE TABLE "new_Student" (
    "org_defined_id" TEXT NOT NULL PRIMARY KEY,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Student" ("date_added", "first_name", "last_name", "org_defined_id") SELECT "date_added", "first_name", "last_name", "org_defined_id" FROM "Student";
DROP TABLE "Student";
ALTER TABLE "new_Student" RENAME TO "Student";
CREATE TABLE "new_Student_Note" (
    "note_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "text" TEXT NOT NULL,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "date_modified" DATETIME,
    "user_id" INTEGER NOT NULL,
    "student_id" TEXT NOT NULL,
    "course_offering_code" TEXT,
    "attachments" BLOB,
    "private" BOOLEAN DEFAULT false,
    CONSTRAINT "Student_Note_course_offering_code_fkey" FOREIGN KEY ("course_offering_code") REFERENCES "Course_offering" ("course_offering_code") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "Student_Note_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "Student" ("org_defined_id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "Student_Note_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION
);
INSERT INTO "new_Student_Note" ("attachments", "course_offering_code", "date_added", "date_modified", "note_id", "private", "student_id", "text", "user_id") SELECT "attachments", "course_offering_code", "date_added", "date_modified", "note_id", "private", "student_id", "text", "user_id" FROM "Student_Note";
DROP TABLE "Student_Note";
ALTER TABLE "new_Student_Note" RENAME TO "Student_Note";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
