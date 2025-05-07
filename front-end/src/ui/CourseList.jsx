import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArchive, faReply } from "@fortawesome/free-solid-svg-icons";

export default function CourseList({ courseOfferings, setCourseOfferings }) {
  // State for search term and archived filter
  const [courseSearchTerm, setCourseSearchTerm] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Filter course offerings based on the search term and archived filter
  const filteredCourseOfferings = courseOfferings.filter((course) => {
    const matchesSearchTerm =
      course.course_offering_code
        .toLowerCase()
        .includes(courseSearchTerm.toLowerCase()) ||
      course.course_code
        .toLowerCase()
        .includes(courseSearchTerm.toLowerCase()) ||
      course.Course.course_name.toLowerCase().includes(courseSearchTerm.toLowerCase());

    const matchesArchivedFilter = showArchived || !course.archived;

    return matchesSearchTerm && matchesArchivedFilter;
  });

  // Handle archive click (opens modal)
  const handleArchiveClick = (course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const handleArchivePatch = async (course) => {
    const targetCourse = course || selectedCourse; // Use the passed course or fallback to selectedCourse
    if (!targetCourse) {
      console.error("No course selected for archiving");
      return;
    }

    try {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(
        `http://localhost:3000/course-offerings/${targetCourse.course_offering_code}/toggleArchived`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to toggle archived status");
      }

      // Update the UI after successful patch
      const updatedCourse = await response.json();
      setCourseOfferings((prevCourses) =>
        prevCourses.map((c) =>
          c.course_offering_code === targetCourse.course_offering_code
            ? { ...c, archived: updatedCourse.archived }
            : c
        )
      );
    } catch (error) {
      console.error("Error toggling archived status:", error);
    } finally {
      if (targetCourse === selectedCourse) {
        setIsModalOpen(false);
        setSelectedCourse(null);
      }

      window.location.reload(); // Reload the page to reflect changes
    }
  };

  // Handle cancel archive (closes modal)
  const handleCancelArchive = () => {
    setIsModalOpen(false);
    setSelectedCourse(null);
  };

  return (
    <div className="flex-grow">
      <h1 className="text-2xl font-bold mb-4">Courses</h1>
      <div className="flex space-x-4 mb-4">
        {/* Search Bar */}
        <input
          type="text"
          placeholder="Search courses..."
          value={courseSearchTerm}
          onChange={(e) => setCourseSearchTerm(e.target.value)}
          className="w-full mb-4 p-2 border border-gray-300 rounded"
        />

        {/* Dropdown Menu */}
        <select
          value={showArchived ? "show" : "hide"}
          onChange={(e) => setShowArchived(e.target.value === "show")}
          className="w-full mb-4 p-2 border border-gray-300 rounded"
        >
          <option value="hide">Hide Archived Courses</option>
          <option value="show">Show Archived Courses</option>
        </select>
      </div>
      {filteredCourseOfferings.length > 0 ? (
        <ul className="list-disc pl-5">
          {filteredCourseOfferings.map((course, index) => (
            <React.Fragment key={index}>
              <li className="mb-2 flex justify-between items-center">
                <Link
                  to={`/course/${course.course_offering_code}`}
                  state={{ course }}
                  className="text-blue-500 hover:underline"
                >
                  {course.course_offering_code} - {course.course_code}:{" "}
                  {course.Course.course_name || "No Course Name Available"}
                </Link>

                {course.archived === false ? (
                  <FontAwesomeIcon
                    icon={faArchive}
                    style={{ color: "#c02121" }}
                    className="ml-auto cursor-pointer"
                    onClick={() => handleArchiveClick(course)} // Archive action with confirmation
                  />
                ) : (
                  <FontAwesomeIcon
                    icon={faReply}
                    style={{ color: "#74C0FC" }}
                    className="ml-auto cursor-pointer"
                    onClick={() => handleArchivePatch(course)} // Unarchive action without confirmation
                  />
                )}
              </li>

              {index < filteredCourseOfferings.length - 1 && (
                <hr className="border-t border-gray-300 my-2" />
              )}
            </React.Fragment>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No courses found</p>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full">
            <h2 className="text-xl font-bold mb-4">Confirm Archive</h2>
            <p className="mb-4">
              Are you sure you want to archive the course{" "}
              <span className="font-semibold">
                {selectedCourse.course_name}
              </span>
              ?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleCancelArchive}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={() => handleArchivePatch()} // Explicitly call the function
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}