import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArchive, faReply } from "@fortawesome/free-solid-svg-icons";
import Swal from "sweetalert2";

export default function CourseList({ courseOfferings, setCourseOfferings }) {
  // State for search term and archived filter
  const [courseSearchTerm, setCourseSearchTerm] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  // Filter course offerings based on the search term and archived filter
  const filteredCourseOfferings = courseOfferings.filter((course) => {
    const matchesSearchTerm =
      course.course_offering_code
        .toLowerCase()
        .includes(courseSearchTerm.toLowerCase()) ||
      course.course_code
        .toLowerCase()
        .includes(courseSearchTerm.toLowerCase()) ||
      course.Course.course_name
        .toLowerCase()
        .includes(courseSearchTerm.toLowerCase());

    const matchesArchivedFilter = showArchived || !course.archived;

    return matchesSearchTerm && matchesArchivedFilter;
  });

  // Handle archive click (opens SweetAlert2 confirmation)
  const handleArchiveClick = async (course) => {
    const result = await Swal.fire({
      title: "Confirm Archive",
      html: `Are you sure you want to archive the course <strong>${course.Course.course_name}</strong>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, archive it",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      handleArchivePatch(course);
    }
  };

  const handleArchivePatch = async (course) => {
    try {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(
        `http://localhost:3000/course-offerings/${course.course_offering_code}/toggleArchived`,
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
          c.course_offering_code === course.course_offering_code
            ? { ...c, archived: updatedCourse.archived }
            : c
        )
      );

      window.location.reload(); // Reload the page to reflect changes
    } catch (error) {
      console.error("Error toggling archived status:", error);
      Swal.fire({
        title: "Error",
        text: "Failed to archive the course. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  return (
    <div className="flex-grow">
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
                  {course.Course.course_name || "Unknown Course Name"}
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
    </div>
  );
}
