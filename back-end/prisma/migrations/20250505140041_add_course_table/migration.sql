-- CreateTable
CREATE TABLE "Attendance_Item" (
    "attendance_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "session_name" TEXT,
    "attendance_status_id" INTEGER,
    "enrollment_id" INTEGER,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Attendance_Item_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "Course_Student" ("enrollment_id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "Attendance_Item_attendance_status_id_fkey" FOREIGN KEY ("attendance_status_id") REFERENCES "Attendance_Status" ("attendance_status_id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "Attendance_Status" (
    "attendance_status_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "status_code" TEXT,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Course_Student" (
    "enrollment_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "org_defined_id" INTEGER,
    "course_offering_code" TEXT,
    "calculated_final_grade" REAL,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Course_Student_course_offering_code_fkey" FOREIGN KEY ("course_offering_code") REFERENCES "Course_offering" ("course_offering_code") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "Course_Student_org_defined_id_fkey" FOREIGN KEY ("org_defined_id") REFERENCES "Student" ("org_defined_id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "Course" (
    "course_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "course_code" TEXT NOT NULL,
    "course_name" TEXT,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Course_offering" (
    "course_offering_code" TEXT NOT NULL PRIMARY KEY,
    "course_id" INTEGER,
    "course_code" TEXT,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER,
    "archived" BOOLEAN DEFAULT false,
    CONSTRAINT "Course_offering_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "Course" ("course_id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "Grade_Category" (
    "category_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "category_name" TEXT,
    "category_weight" REAL,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "points" REAL,
    "max_points" REAL
);

-- CreateTable
CREATE TABLE "Grade_Item" (
    "item_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "item_name" TEXT,
    "points" REAL,
    "max_points" REAL,
    "item_weight" REAL,
    "category_id" INTEGER,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "enrollment_id" INTEGER,
    CONSTRAINT "Grade_Item_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "Course_Student" ("enrollment_id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "Grade_Item_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Grade_Category" ("category_id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "Student" (
    "org_defined_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Student_Note" (
    "note_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "text" TEXT NOT NULL,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "date_modified" DATETIME,
    "user_id" INTEGER NOT NULL,
    "student_id" INTEGER NOT NULL,
    "course_offering_code" TEXT,
    "attachments" BLOB,
    "private" BOOLEAN DEFAULT false,
    CONSTRAINT "Student_Note_course_offering_code_fkey" FOREIGN KEY ("course_offering_code") REFERENCES "Course_offering" ("course_offering_code") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "Student_Note_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "Student" ("org_defined_id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "Student_Note_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "User" (
    "user_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "first_name" TEXT,
    "last_name" TEXT,
    "email" TEXT,
    "password" TEXT,
    "date_added" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "admin" BOOLEAN DEFAULT false
);

-- CreateTable
CREATE TABLE "Upload_CSV_History" (
    "upload_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "file_name" TEXT NOT NULL,
    "faculty_user_id" INTEGER NOT NULL,
    "upload_date" DATETIME NOT NULL,
    "status" TEXT NOT NULL,
    "record_count" INTEGER,
    "error_log" TEXT,
    "date_added" DATETIME NOT NULL,
    CONSTRAINT "Upload_CSV_History_faculty_user_id_fkey" FOREIGN KEY ("faculty_user_id") REFERENCES "User" ("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateIndex
CREATE UNIQUE INDEX "Course_course_code_key" ON "Course"("course_code");
