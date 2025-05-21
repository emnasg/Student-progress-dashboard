-- Reset all tables except User (delete all data, keep structure)
PRAGMA foreign_keys = OFF;

DELETE FROM Student_Note;
DELETE FROM Attendance_Item;
DELETE FROM Grade_Item;
DELETE FROM Grade_Category;
DELETE FROM Attendance_Status;
DELETE FROM Course_Student;
DELETE FROM Course_offering;
DELETE FROM Course;
DELETE FROM Upload_CSV_History;
DELETE FROM Student;

PRAGMA foreign_keys = ON;

-- Optionally, reset AUTOINCREMENT counters (for SQLite)
DELETE FROM sqlite_sequence WHERE name IN (
  'Student_Note', 'Attendance_Item', 'Attendance_Status', 'Grade_Item', 'Grade_Category',
  'Course_Student', 'Course_offering', 'Course', 'Upload_CSV_History'
);

UPDATE User
SET email = 'michael.crocker@nscc.ca'
WHERE user_id = 1;