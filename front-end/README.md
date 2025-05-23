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
  - Visualizes attendance data over time using Recharts line chart.
  - **Individual Student Mode**: Displays an individual student's attendance trend, plotting specific attendance statuses like **Present**, **Late**, and **Absent** for each session.
  - **Course Average Mode**: Shows the **average attendance trend** across an entire course.
  - The chart provides clear visual cues for different attendance statuses through distinct colors and includes **reference lines** to easily identify common attendance thresholds (Absent, Late, Present), offering a quick overview of attendance patterns.


- **AttendanceComparisonChart**
  - Generates a **multi-line chart** using Recharts to compare a student's attendance trends across multiple enrolled courses.
  - Processes attendance items for each course, converts status codes (like **'Present'**, **'Late'**, **'Absent'**) into numerical values for plotting, and displays them on a shared **"session number"** x-axis.
  - **Interactive legends**: Users can toggle the visibility of individual course attendance lines.
  - **Custom tooltip**: Displays detailed attendance status information on hover.

- **AttendancePieChart**
  - Generates a **pie chart** to visually represent the distribution of attendance statuses (e.g., **Present**, **Absent**, **Late**) from a given set of attendance records.
  - Categorizes each attendance item based on its status code and date.
  - Aggregates the counts for each category.
  - Renders a **responsive pie chart** using Recharts.
  - **Legend**: Displays each attendance category.
  - **Custom tooltip**: Shows the **count** and **percentage** for each attendance category.

- **CourseList**  
  - Displays searchable list of uploaded courses.
  - Archive icon (red) or Revert icon (blue) changes the `archived` state.
  - Default view hides archived courses.
  - Archive toggle via:
    ```
    PATCH http://localhost:3000/course-offerings/${course.course_offering_code}/toggleArchived
    ```
- **CollapsibleSection**
  - **Reusable React UI element** that creates a section of content which can be **expanded or collapsed**.
  - **Clickable header** displaying a **title** and an **arrow icon** indicating the current open/closed state.
  - **Conditional rendering**: the section’s children are only rendered when the section is open.
  - Optional `flagColor` prop to **visually highlight the header** with a specific color — useful for drawing attention to important sections.

- **CourseAttendanceComparisonChart**
  - Visualizes and compares the **attendance trends of multiple students** within a single course using a **Recharts line chart**.
  - **Conversion of attendance statuses** into numerical values for plotting.
  - Each student’s attendance is represented as a **separate line** on the chart.
  - **Interactive legend** allows users to toggle the visibility of individual student lines.

- **CourseSummaryCard**
  - Presents **key summary information about a course**.
  - Displays the **offering code**, **course code**, **course name**, and **archived status**.
  - Displays a **high-level overview of student performance**, including:
    - **Total number of enrolled students**.
    - Count of **low-grade students** (final grade below 60%).
    - Count of **mid-grade students** (final grade between 60–75%).
    
- **CourseUpdatesReport**  
  - Displays courses with no updates in the last 2 weeks.

- **CustomTabs**
  - Provides a **dynamic and versatile tabbed navigation interface** for React applications.
  - - **Tabbed interface** that renders:
  - Clickable tabs with a **label** and an optional **count**.
    - Only the **content associated with the active tab**.
  - **URL synchronization** using `react-router-dom`’s `useSearchParams`:
    - The active tab is stored in the `tab` query parameter.
    - This enables **persistent tab state across page loads**.
    - Allows **direct linking** to specific tab views.
 
- **FailingAttendanceReport**  
  - Shows courses with students absent in the last 2 classes.
  - Uses `GET` calls to:
    ```
    http://localhost:3000/course-students/student/${student.org_defined_id}
    ```

- **FailingGradesReport**
  - Shows courses with students enrolled who have grade issues.
  - Uses `GET` calls to:
    ```
    http://localhost:3000/course-offerings/${course_offering_code}
    ```   
- **GradeCategoryChart**
  -   Displays student performance within specific grade categories (e.g., "Homework", "Quizzes") by charting **Points Scored** vs. **Max Points** for each item.
  -   Automatically renders as a LineChart for "In-class Activities" and a BarChart for all other categories.
  -   Provides detailed information on hover.
  
- **GradeComparisonChart**
  - Creates horizontal bar charts to compare grade data, suitable for displaying either individual assignment grades or overall final course grades.
  - Bars are automatically colored (red, orange, green) based on grade percentage ranges, and the data is sorted from highest to lowest for clear visualization.
  - Accepts props for **dataKey** (e.g., 'percentage'), **yAxisKey** (e.g., 'studentName' or 'courseName'), **xAxisLabel** (e.g., 'Assignment Grade (%)'), and **chartTitle** for flexible use.
  
- **NavBar**  
  - Navigation across all pages.
  - Clicking the logo redirects to Home.
  - Component Manager (on Home) allows:
    - Toggle visibility of components (saved in localStorage)
    - Save component order (stored as array in localStorage)

- **RichTextEditorTipTap**  
  - Rich text editor for student notes using TipTap

- **StudentNotesTable**
  - Displayed in the **student details page**, will display **notes** and allow **adding new notes** for a specific student
  - Takes student ID as a prop and queries for student notes
  - Uses `GET` calls to:
    ```
    "http://localhost:3000/student-notes/student/" + selectedStudentId
    ```   
  - Displays all notes on a table
  - Import **RichTextEditorTipTap** component to allow addning new notes to a specific student
  
- **StudentTable**  
  - Sortable/searchable table of students in non-archived courses
  - Shows:
    - Average grade across all courses
    - Lowest grade
  - Grades shown as % of top average and top grade
  - Color-coded flags for lowest grade (yellow/red)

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
