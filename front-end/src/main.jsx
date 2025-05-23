// Modules
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

// Components
import CourseDetails from "./routes/CourseDetails";
import Courses from "./routes/Courses";
import Csv from "./routes/Csv";
import Home from "./routes/Home";
import Login from "./routes/Login"; // <-- 👈 Add this import
import StudentDetails from "./routes/StudentDetails";
import Students from "./routes/Students";
import UploadHistory from "./routes/UploadHistory";
import AssignmentDetails from "./routes/assignmentDetails";

// CSS
import "./index.css";

const router = createBrowserRouter([
  {
    path: "/home",
    element: <Home />,
  },
  {
    path: "/",
    element: <Login />,
  },
  {
    path: "/students",
    element: <Students />,
  },
  {
    path: "/csv",
    element: <Csv />,
  },
  {
    path: "/student/:id",
    element: <StudentDetails />,
  },
  {
    path: "/courses",
    element: <Courses />,
  },
  {
    path: "/course/:courseOfferingCode",
    element: <CourseDetails />,
  },
  {
    path: "/uploads",
    element: <UploadHistory />,
  },
  {
    path: "/course/:courseOfferingCode/assignment-name/:assignmentName",
    element: <AssignmentDetails />,
  }
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
