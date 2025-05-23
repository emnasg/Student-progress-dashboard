# Student Progress Dashboard – Front-End Overview

## Introduction
This document provides a general overview of the Front-End portion of the Student Progress Dashboard project.

The project goal is to create a web application that enables the end user to upload CSV reports for grades and attendance (exported from Brightspace), allowing them to easily access graphs, statistics, and comparisons for all students in each uploaded course.

The program has been built using a variation of the MERN Stack, which we refer to as the **SERN stack** (SQLite, Express, React, Node.js).  
The front-end team decided to use **Vite** as a build tool for React.

---

## Pages (Routes)

### Login
Upon starting the application, the user will be presented with the login page.

By inserting a correct username and password (contained in the SQLite Database, under the `User` table) in the Login Form, a `POST` call will be made to the endpoint:

```
http://localhost:3000/login/userLogin
```

The login route processes the response by saving a **JWT token** in the session storage. The token will be used in all the following API calls to authenticate the User.  
Additionally, the user ID will be saved in the session store. This will eventually be used to filter data from API calls, to display courses and students uploaded by the appropriate User.

---

### Home
After logging in, the User will be redirected to the Home page.

When reaching the page from the Login page, the User will be asked by a prompt if they want to upload one or more CSV files. If the User accepts the prompt, they will be redirected to the CSV upload page.  
If there are no Courses present in the SQLite Database, a button will appear at the top of the homepage, prompting the User to upload one or more CSV files. Upon pressing the button, the user will be redirected to the CSV upload page.

The data in the page is accessed through two separate `GET` calls to the endpoints:

```
http://localhost:3000/course-offerings
http://localhost:3000/students
```

The Home page currently supports **Drag and Drop** functionality using the `react-dnd` library. Components are arranged in a grid, which is passed to the navbar, which handles saving their position and togglable visibility.

The homepage displays:
- A general overview of all students (average and lowest grades).
- A general overview of all courses.
- Specific components to filter:
  - Courses with attendance/grades issues.
  - Courses without CSV uploads in the last two weeks.

---

### Students
The Students page shows a list of all the students enrolled in each course, along with their notes. This list is searchable and filterable by course.

Each student entry includes a colour-coded button to view and add notes.  
Clicking on a student redirects the user to the **Student Detail** page.

---

### Student Details
On the Student Details page, the user will see a series of **graphs summarizing performance and attendance** across all courses.

From here, users can:
- Click **Generate Report** to receive an AI-generated report.
- Use the **Tabs** navigation to:
  - View notes for the student.
  - Access detailed performance per course, including:
    - **Grade breakdown**
    - **Attendance trend**

Both breakdown and trend are color-coded based on performance.

---

### Courses
The Courses page displays both **active** and **archived** courses uploaded by the user.  
Course data is either passed from a previous route or fetched via:

```
GET http://localhost:3000/course-offerings
```

This request includes the JWT token for authentication.

#### Course Display
Courses are shown in two tabs:
- **Active Courses**
- **Archived Courses**

Each course entry includes:
- Course Name and Code
- Offering Code
- Archive/Unarchive button (toggles `archived` attribute)

#### Course Details
Displays:
- Overview of course details
- Total enrolled students
- Number of students with issues

Tabs navigation gives access to:
- Student list (with color-coded flags: yellow/red for grade issues)
- Grade categories (Assignments, Tech-Checks, Quizzes, etc.)

---

### Upload History
Displays a sortable table with historical data for all uploads in the SQLite database.

---

### Upload CSV
Includes a file browser with **Drag-and-Drop** support.

Features:
- Remove individual files (via `X`) or all files (`Remove All` button)
- Click **Upload** to start process

During upload:
- File names are checked for duplicates/conflicts
- Prompts are shown if:
  - File already exists
  - More recent file exists
  - Older files among simultaneous uploads (they are skipped)

A **progress bar** displays upload percentage.  
On completion, a **summary prompt** shows counts of:
- New students
- New courses
- Attendance statuses
- Grade categories
- Course-student links

---

## Components

- **AttendanceChart**
- **AttendanceComparisonChart**
- **CollapsibleSection**
- **CourseList**  
  - Displays searchable list of uploaded courses.
  - Archive icon (red) or Revert icon (blue) changes the `archived` state.
  - Default view hides archived courses.
  - Archive toggle via:
    ```
    PATCH http://localhost:3000/course-offerings/${course.course_offering_code}/toggleArchived
    ```

- **CourseSummaryCard**
- **CourseTabContent**
- **CourseUpdatesReport**  
  - Displays courses with no updates in the last 2 weeks.

- **CustomTabs**
- **FailingAttendanceReport**  
  - Shows courses with students absent in the last 2 classes.
  - Uses `GET` calls to:
    ```
    http://localhost:3000/course-students/student/${student.org_defined_id}
    ```

- **FailingGradesReport**
- **GradeCategoryChart**
- **GradeComparisonChart**
- **NavBar**  
  - Navigation across all pages.
  - Clicking the logo redirects to Home.
  - Component Manager (on Home) allows:
    - Toggle visibility of components (saved in localStorage)
    - Save component order (stored as array in localStorage)

- **RichTextEditorTipTap**  
  - Rich text editor for student notes using TipTap

- **StudentNotesTable**
- **StudentTable**  
  - Sortable/searchable table of students in non-archived courses
  - Shows:
    - Average grade across all courses
    - Lowest grade
  - Grades shown as % of top average and top grade
  - Color-coded flags (yellow/red)

---

## Libraries

### TailwindCSS
- Primary styling method.
- Fast, customizable, and prototyping-friendly.

### FontAwesome
- Consistent icons via React individual imports.

### TipTap
- Rich text editor for notes.
- Saves HTML content.
- Drag-and-drop/copy-paste/file browser image upload.
- Designed for React + Node.

### React-dnd
- Drag-and-drop support.
- Used for component grids (Home page and beyond).
- Handles dynamic height changes.

### Recharts
- React-specific charting library.
- Easy to integrate with components, props, and state.

### SweetAlerts2
- Used for all dialog boxes.
- Easy setup and consistent look.
