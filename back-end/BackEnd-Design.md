# Back-End Design Manual

## Important Credentials

- Google Account (owns Google Gemini API key)
  - Username: student.progress.dashboard.devs@gmail.com
  - Password: NSCC2025

## Models (Database Tables)

- **Student**: Stores student personal information.
- **User**: Stores user (faculty/admin) information.
- **Course**: Master data for courses.
- **Course_offering**: Specific offerings of a course (semester, section, etc.).
- **Course_Student**: Links students to course offerings (enrollments).
- **Grade_Category**: Grading categories (Assignments, Exams, etc.).
- **Grade_Item**: Individual grade items (Assignment 1, Exam 1, etc.).
- **Attendance_Status**: Possible attendance statuses (Present, Absent, etc.).
- **Attendance_Item**: Attendance records for each session.
- **Student_Note**: Notes about students (faculty comments, attachments).
- **Upload_CSV_History**: History of uploaded CSV files.

## Middleware & Frameworks

- **Express.js**: Main web framework for building REST APIs.
- **Prisma**: ORM for database access and migrations.
- **Multer**: Middleware for handling file uploads (CSV files).
- **Swagger (swagger-jsdoc, swagger-ui-express)**: For API documentation and testing.
- **CORS**: Middleware to enable Cross-Origin Resource Sharing.
- **Helmet**: Middleware for securing HTTP headers.
- **Morgan**: HTTP request logger middleware.

## NPM Packages and Their Purpose

| Package Name           | Purpose                                                                 |
|------------------------|-------------------------------------------------------------------------|
| express                | Web framework for Node.js REST APIs                                     |
| @prisma/client         | Prisma ORM client for database queries                                  |
| prisma                 | Prisma CLI for migrations and schema management                         |
| multer                 | Middleware for handling multipart/form-data (file uploads)              |
| papaparse              | CSV parsing in Node.js (for reading grade/attendance files)             |
| swagger-jsdoc          | Generates Swagger/OpenAPI docs from JSDoc comments                      |
| swagger-ui-express     | Serves Swagger UI for API documentation                                 |
| cors                   | Enables CORS for cross-origin requests                                  |
| helmet                 | Secures HTTP headers                                                    |
| morgan                 | HTTP request logging                                                    |
| dotenv                 | Loads environment variables from `.env` file                            |
| bcrypt                 | Password hashing for user authentication                                |
| jsonwebtoken           | JWT authentication and authorization                                    |
| nodemon (dev)          | Automatically restarts server on code changes (development only)        |
| gem@google/genai       | Gemini AI generates student reports based on databse information        |
| striptags              | Used to remove HTML content from the notes records, used in report gen  |
| sanitize-html          | Sanitises Gemini generated reports to prevent injection vulnerability   |

## Project Structure Overview

```
back-end/
  ├── src/
  │   ├── controllers/      # Route handlers (business logic)
  │   ├── routes/           # Express route definitions
  │   ├── services/         # Business logic, DB access via Prisma
  │   ├── helpers/          # Utility/helper functions (responses, messages)
  │   ├── prismaClient.js   # Prisma client instance
  │   └── ...               # Other supporting files
  ├── data/
  │   └── init-db.sql       # SQL schema for database tables
  ├── package.json
  └── ...
```

---

**How to use:**  
- Refer to this manual for understanding the database models, middleware, and packages used in the back-end.
- Use the `init-db.sql` file to initialize your database schema.
- See the `controllers/`, `routes/`, and `services/` folders for implementation details.

---