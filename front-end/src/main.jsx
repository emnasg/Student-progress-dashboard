// Modules
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from "react-router-dom";

// Components
import Home from './routes/Home';
import Students from './routes/Students';
import Csv from './routes/Csv';

// CSS
import './index.css'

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
  }
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)