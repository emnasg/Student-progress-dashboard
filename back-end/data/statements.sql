CREATE TABLE Student (
    org_defined_id INTEGER PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE User (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    password TEXT, -- hashed
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    admin BOOLEAN DEFAULT FALSE
);

CREATE TABLE Course_offering (
    course_offering_code TEXT PRIMARY KEY,
    course_code TEXT, -- e.g., WEBBD5000
    course_name TEXT,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER,
    archived BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES User(user_id)
);

CREATE TABLE Course_Student (
    enrollment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    org_defined_id INTEGER,
    course_offering_code TEXT,
    calculated_final_grade REAL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (org_defined_id) REFERENCES Student(org_defined_id),
    FOREIGN KEY (course_offering_code) REFERENCES Course(course_offering_code)
);

CREATE TABLE Grade_Category (
    category_id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_name TEXT,
    category_weight REAL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    points REAL,
    max_points REAL
);

CREATE TABLE Grade_Item (
    item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT,
    points REAL,
    max_points REAL,
    item_weight REAL,
    category_id INTEGER,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    enrollment_id INTEGER,
    FOREIGN KEY (category_id) REFERENCES Grade_Category(category_id),
    FOREIGN KEY (enrollment_id) REFERENCES Course_Student(enrollment_id)
);

CREATE TABLE Attendance_Status (
    attendance_status_id INTEGER PRIMARY KEY AUTOINCREMENT,
    status_code TEXT CHECK (status_code IN ('P', 'AA', 'L', 'A', 'CC', 'SD')),
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Attendance_Item (
    attendance_id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_name TEXT,
    attendance_status_id INTEGER,
    enrollment_id INTEGER,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (attendance_status_id) REFERENCES Attendance_Status(attendance_status_id),
    FOREIGN KEY (enrollment_id) REFERENCES Course_Student(enrollment_id)
);

CREATE TABLE Student_Note (
    note_id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modified TIMESTAMP,
    user_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    course_offering_code TEXT NOT NULL,
    attachments BLOB,
    private BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES User(user_id),
    FOREIGN KEY (student_id) REFERENCES Student(org_defined_id),
    FOREIGN KEY (course_offering_code) REFERENCES Course(course_offering_code)
);

ALTER TABLE Course RENAME TO Course_offering;

INSERT INTO Student (org_defined_id, first_name, last_name) VALUES
(1001, 'John', 'Doe'),
(1002, 'Jane', 'Smith'),
(1003, 'Alice', 'Johnson'),
(1004, 'Bob', 'Brown'),
(1005, 'Charlie', 'Green'),
(1006, 'Diana', 'Prince'),
(1007, 'Ethan', 'Hunt'),
(1008, 'Fiona', 'Gallagher'),
(1009, 'George', 'Martin'),
(1010, 'Hannah', 'Lee');

INSERT INTO Course_offering (course_offering_code, course_code, course_name, user_id) VALUES
('COF1001', 'WEBBD5000', 'Web Development Fundamentals', 1),
('COF1002', 'PROGD6000', 'Programming with JavaScript', 1),
('COF1003', 'DBASD7000', 'Database Systems and Design', 2),
('COF1004', 'NETWD8000', 'Networking and Security Basics', 2),
('COF1005', 'DEVOP9000', 'DevOps and Cloud Deployment', 3);

CREATE TABLE Upload_CSV_History (
    upload_id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_name TEXT NOT NULL,
    faculty_user_id INTEGER NOT NULL,
    upload_date DATETIME NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Pending', 'Completed', 'Failed')),
    record_count INTEGER,
    error_log TEXT,
    date_added DATETIME NOT NULL,
    FOREIGN KEY (faculty_user_id) REFERENCES User(user_id)
);


CREATE TABLE Course (
    course_id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_code TEXT NOT NULL,
    course_name TEXT NOT NULL,
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE Course_offering RENAME TO Course_offering_ignore;

CREATE TABLE Course_offering (
    course_offering_code TEXT PRIMARY KEY,
    course_id INTEGER,
    date_added DATETIME,
    user_id INTEGER,
    archived BOOLEAN,
    FOREIGN KEY (course_id) REFERENCES Course(course_id),
    FOREIGN KEY (user_id) REFERENCES User(user_id)
);


SELECT typeof(attachments), attachments FROM Student_Note LIMIT 5;
