import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import {
  faPuzzlePiece,
  faEye,
  faEyeSlash,
  faTriangleExclamation
} from "@fortawesome/free-solid-svg-icons";

export default function Navbar({
  students = null,
  courses = null,
  gridItems = null,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const resetDatabase = async () => {

    const result1 = await Swal.fire({
      title: 'Reset Database - Are you sure?',
      text: "All records will be deleted. This cannot be undone!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, reset it',
      cancelButtonText: 'No, keep my data',
    });

    if (!result1.isConfirmed) {
      return;
    }

    const result2 = await Swal.fire({
      title: 'SECOND WARNING!',
      text: "Are you sure? The database reset cannot be undone!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, reset it',
      cancelButtonText: 'No, keep my data',
    });

    if (!result2.isConfirmed) {
      return;
    }

    const result3 = await Swal.fire({
      title: '<strong>FINAL WARNING!</strong>',
      html: `
        <p style="color: #d33; font-weight: bold;">
          This will permanently delete all records in the database.
          This action cannot be undone.
        </p>
        <p>&nbsp;</p>
        <p>Type <strong>RESET</strong> to confirm:</p>
        <input id="confirm-input" class="swal2-input" placeholder="Type RESET">
      `,
      icon: 'error',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, reset it',
      cancelButtonText: 'No, keep my data',
      focusCancel: true,
      preConfirm: () => {
        const input = document.getElementById('confirm-input').value;
        if (input !== 'RESET') {
          Swal.showValidationMessage('You must type "RESET" to proceed');
          return false;
        }
        return true;
      },
    });

    if (!result3.isConfirmed) {
      return;
    }

    runDatabaseReset();

  };

  // start post request example
  const runDatabaseReset = async () => {

    try {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch('http://localhost:3000/api/reset-db', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        // body: JSON.stringify("test")
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      //const responseFromAPI = await response.json();

      const resultSuccess = await Swal.fire({
        title: 'Reset Success',
        text: "The database has been reset",
        icon: 'success',
        showCancelButton: false,
      });

      // add redirect reset here
      //alert("redirect / reset now executes");
      navigate(0); // Refreshes current route

    } catch (err) {

      const resultFailure = await Swal.fire({
        title: 'Database Reset Failed',
        text: "Database reset failed. Please contact your system administrator.",
        icon: 'warning',
      });

      console.error('Reset database post failed:', err.message);
    }
  };

  const handleClickOutside = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
      setIsMenuOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <nav className="bg-cyan-500 border-b">
      <div className="max-w-screen-lg mx-auto flex items-center justify-between p-4">
        <Link to="/home" className="text-2xl font-semibold text-white">
          Student Progress Dashboard
        </Link>
        <div className="hidden md:block">
          <ul className="flex space-x-6 items-center">
            <li>
              <Link
                to="/home"
                className="text-white hover:text-blue-300"
                aria-current="page"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to={`/students`}
                state={{ allStudents: students, allCourses: courses }}
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent"
              >
                Students
              </Link>
            </li>
            <li>
              <Link
                to={`/courses`}
                state={{ allCourses: courses }}
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent"
              >
                Courses
              </Link>
            </li>
            <li className="flex items-center space-x-2">
              <Link
                to="/uploads"
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent"
              >
                Upload History
              </Link>
            </li>
            <li className="flex items-center space-x-2">
              <Link
                to="/csv"
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent"
              >
                Upload CSV
              </Link>
            </li>
            {location.pathname === "/home" && ( // Only show on Home page
              <li className="flex items-center space-x-2">
                <button onClick={toggleMenu} className="ml-10">
                  <FontAwesomeIcon icon={faPuzzlePiece} size="lg" />
                </button>
              </li>
            )}

            {location.pathname === "/home" && ( // Only show on Home page
              <li className="flex items-center space-x-2">

                <div className="group relative inline-block">
                  <button onClick={resetDatabase}>
                    <div className="bg-red-500 hover:bg-red-700 hover:scale-130 transform rounded-lg w-8 h-8 flex items-center justify-center transition-transform duration-100">
                      <FontAwesomeIcon icon={faTriangleExclamation} className="text-white text-lg" />
                    </div>
                  </button>
                  {/* Tooltip */}
                  <div className="absolute left-0 mt-2 -ml-45 w-100 hidden group-hover:block bg-gray-800 text-white text-sm rounded px-3 py-2 shadow-lg z-10 text-left">
                    <div className="pt-2 text-center">
                      Reset the Student Progress Dashboard database.
                    </div>
                    <div className="pt-2 text-center text-lg font-bold text-red-400 mb-1">
                      WARNING!
                    </div>
                    <div className="text-center">
                      Clicking this button deletes all student and course data in the Student Progress Dashboard database.
                    </div>
                    <div className="pt-3 text-center text-lg font-bold text-red-400 mb-1 pt-2">
                      THIS ACTION CANNOT BE UNDONE.
                    </div>
                  </div>

                </div>

              </li>
            )}

          </ul>
        </div>
        <div
          ref={menuRef}
          className={`fixed top-0 right-0 h-full w-64 bg-gray-100 shadow-lg transform ${isMenuOpen ? "translate-x-0" : "translate-x-full"
            } transition-transform duration-300`}
        >
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold text-gray-800">
              Components Manager
            </h3>
          </div>
          <ul className="p-4 space-y-4">
            {gridItems &&
              gridItems.map((item, index) => {
                const savedVisibility = localStorage.getItem(
                  "gridItemsVisibility"
                );
                const parsedVisibility = savedVisibility
                  ? JSON.parse(savedVisibility)
                  : {};
                const isVisible = parsedVisibility[item.id] ?? true;

                return (
                  <li
                    key={item.id}
                    className="flex justify-between items-center cursor-pointer"
                    onClick={() => {
                      const updatedVisibility = {
                        ...parsedVisibility,
                        [item.id]: !isVisible,
                      };
                      localStorage.setItem(
                        "gridItemsVisibility",
                        JSON.stringify(updatedVisibility)
                      );

                      // Trigger a page re-render
                      window.location.reload();
                    }}
                  >
                    <span>{item.id}</span>
                    <FontAwesomeIcon icon={isVisible ? faEye : faEyeSlash} />
                  </li>
                );
              })}
          </ul>
          <div className="p-4">
            <button
              className="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
              onClick={() => {
                // Save the current order of gridItems
                const currentOrder = gridItems.map((item) => item.id);
                localStorage.setItem(
                  "gridItemsOrder",
                  JSON.stringify(currentOrder)
                );
                alert("Component order saved!");
              }}
            >
              Save Components Order
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
