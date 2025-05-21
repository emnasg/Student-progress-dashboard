-- =========================
-- Table: Student
-- Stores student personal information
-- =========================
CREATE TABLE Student (
    org_defined_id INTEGER PRIMARY KEY, -- Unique student ID (organization defined)
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- When the student was added
);

-- =========================
-- Table: User
-- Stores user (faculty/admin) information
-- =========================
CREATE TABLE User (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    password TEXT,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    admin BOOLEAN DEFAULT FALSE -- True if user is an admin
);

-- =========================
-- Table: Course
-- Stores course master data
-- =========================
CREATE TABLE Course (
    course_id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_code TEXT NOT NULL, -- e.g. "WEBD5000"
    course_name TEXT NOT NULL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- Table: Course_offering
-- Stores specific offerings of a course (by semester, section, etc.)
-- =========================
CREATE TABLE Course_offering (
    course_offering_code TEXT PRIMARY KEY, -- Unique code for this offering
    course_id INTEGER, -- FK to Course
    date_added DATETIME,
    user_id INTEGER, -- FK to User (faculty)
    archived BOOLEAN, -- True if offering is archived
    FOREIGN KEY (course_id) REFERENCES Course(course_id),
    FOREIGN KEY (user_id) REFERENCES User(user_id)
);

-- =========================
-- Table: Course_Student
-- Links students to course offerings (enrollments)
-- =========================
CREATE TABLE Course_Student (
    enrollment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    org_defined_id INTEGER, -- FK to Student
    course_offering_code TEXT, -- FK to Course_offering
    calculated_final_grade REAL, -- Final grade for this enrollment
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (org_defined_id) REFERENCES Student(org_defined_id),
    FOREIGN KEY (course_offering_code) REFERENCES Course_offering(course_offering_code)
);

-- =========================
-- Table: Grade_Category
-- Stores grading categories (e.g., Assignments, Exams)
-- =========================
CREATE TABLE Grade_Category (
    category_id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_name TEXT,
    category_weight REAL, -- Weight of this category in final grade
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    points REAL, -- Total points earned in this category
    max_points REAL -- Maximum possible points in this category
);

-- =========================
-- Table: Grade_Item
-- Stores individual grade items (e.g., Assignment 1, Exam 1)
-- =========================
CREATE TABLE Grade_Item (
    item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT,
    points REAL, -- Points earned
    max_points REAL, -- Maximum points possible
    item_weight REAL, -- Weight of this item in its category
    category_id INTEGER, -- FK to Grade_Category
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    enrollment_id INTEGER, -- FK to Course_Student
    FOREIGN KEY (category_id) REFERENCES Grade_Category(category_id),
    FOREIGN KEY (enrollment_id) REFERENCES Course_Student(enrollment_id)
);

-- =========================
-- Table: Attendance_Status
-- Stores possible attendance statuses
-- =========================
CREATE TABLE Attendance_Status (
    attendance_status_id INTEGER PRIMARY KEY AUTOINCREMENT,
    status_code TEXT CHECK (status_code IN ('P', 'AA', 'L', 'A', 'CC', 'SD')), -- P=Present, AA=Authorized Absence, etc.
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- Table: Attendance_Item
-- Stores attendance records for each session
-- =========================
CREATE TABLE Attendance_Item (
    attendance_id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_name TEXT,
    attendance_status_id INTEGER, -- FK to Attendance_Status
    enrollment_id INTEGER, -- FK to Course_Student
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (attendance_status_id) REFERENCES Attendance_Status(attendance_status_id),
    FOREIGN KEY (enrollment_id) REFERENCES Course_Student(enrollment_id)
);

-- =========================
-- Table: Student_Note
-- Stores notes about students (e.g., faculty comments)
-- =========================
CREATE TABLE Student_Note (
    note_id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL, -- The note content
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modified TIMESTAMP,
    user_id INTEGER NOT NULL, -- FK to User (who wrote the note)
    student_id INTEGER NOT NULL, -- FK to Student
    course_offering_code TEXT NOT NULL, -- FK to Course_offering
    attachments BLOB, -- Optional file attachments
    private BOOLEAN DEFAULT FALSE, -- True if note is private
    FOREIGN KEY (user_id) REFERENCES User(user_id),
    FOREIGN KEY (student_id) REFERENCES Student(org_defined_id),
    FOREIGN KEY (course_offering_code) REFERENCES Course_offering(course_offering_code)
);

-- =========================
-- Table: Upload_CSV_History
-- Stores history of uploaded CSV files
-- =========================
CREATE TABLE Upload_CSV_History (
    upload_id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_name TEXT NOT NULL,
    faculty_user_id INTEGER NOT NULL, -- FK to User
    upload_date DATETIME NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Pending', 'Completed', 'Failed')),
    record_count INTEGER,
    error_log TEXT,
    date_added DATETIME NOT NULL,
    FOREIGN KEY (faculty_user_id) REFERENCES User(user_id)
);
