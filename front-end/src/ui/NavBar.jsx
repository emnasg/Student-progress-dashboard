import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPuzzlePiece,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";

export default function Navbar({
  students = null,
  courses = null,
  gridItems = null,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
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
          </ul>
        </div>
        <div
          ref={menuRef}
          className={`fixed top-0 right-0 h-full w-64 bg-gray-100 shadow-lg transform ${
            isMenuOpen ? "translate-x-0" : "translate-x-full"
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
