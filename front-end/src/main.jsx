// Modules
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from "react-router-dom";

// Components
import Home from './routes/Home';
import Csv from './routes/Csv';
import StudentDetails from './routes/StudentDetails';
import Students from './routes/Students';
import Courses from './routes/Courses'; // ✅ YOU FORGOT THIS LINE!

// CSS
import './index.css';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />
  },
  {
    path: "/students",
    element: <Students />
  },
  {
    path: "/csv",
    element: <Csv />
  },
  {
    path: "/student/:id",
    element: <StudentDetails />
  },
  {
    path: "/courses",
    element: <Courses /> 
  }
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
