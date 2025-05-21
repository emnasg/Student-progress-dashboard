import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown, faCaretRight } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

export default function FailingAttendanceReport({
  showAttendanceCourses,
  setShowAttendanceCourses,
  students,
  courseOfferings,
}) {
  const [failingAttendanceCourses, setFailingAttendanceCourses] = useState([]);
  const [loading, setLoading] = useState(true); // Add loading state

  useEffect(() => {
    const fetchFailingAttendanceCourses = async () => {
      try {
        setLoading(true); // Set loading to true before fetching data
        const token = sessionStorage.getItem("authToken");
        if (!token) {
          throw new Error("No authentication token found");
        }

        const coursesWithRecentAbsences = new Set();

        for (const student of students) {
          const response = await fetch(
            `http://localhost:3000/course-students/student/${student.org_defined_id}`,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (!response.ok) {
            throw new Error(
              `Failed to fetch attendance data for student ${student.org_defined_id}`
            );
          }

          const data = await response.json();

          for (const enrollment of data.data.data) {
            const recentAttendance = enrollment.Attendance_Item.slice(-2);
            if (recentAttendance.length <= 0) {
              continue;
            }

            // Check if there are 3 consecutive absences
            const hasThreeConsecutiveAbsences = recentAttendance.every(
              (attendance) => attendance.Attendance_Status.status_code === "A"
            );

            if (hasThreeConsecutiveAbsences) {
              coursesWithRecentAbsences.add(enrollment.course_offering_code);
            }
          }
        }

        // Filter out archived courses
        const filteredCourses = Array.from(coursesWithRecentAbsences).filter(
          (courseCode) => {
            const course = courseOfferings.find(
              (offering) => offering.course_offering_code === courseCode
            );
            return course && course.archived === false;
          }
        );

        console.log("Filtered courses:", filteredCourses);

        setFailingAttendanceCourses(filteredCourses);
      } catch (error) {
        console.error("Error fetching failing attendance courses:", error);
      } finally {
        setLoading(false); // Set loading to false after fetching data
      }
    };

    fetchFailingAttendanceCourses();
  }, [students]);

  return (
    <div className="border-gray-300 pl-5">
      {loading ? ( // Show loading text while data is being fetched
        <p className="text-lg">Loading attendance data...</p>
      ) : (
        <>
          <p className="text-lg">
            There are{" "}
            <span className="font-bold">{failingAttendanceCourses.length}</span>{" "}
            courses with students having recent attendance issues.
          </p>

          {/* Collapsible section for Attendance Issues */}
          <div className="max-w-screen-lg mx-auto p-5">
            <button
              className="w-full text-left px-4 py-2 rounded font-semibold bg-cyan-500 text-white"
              onClick={() => setShowAttendanceCourses(!showAttendanceCourses)}
            >
              {showAttendanceCourses ? (
                <FontAwesomeIcon icon={faCaretDown} />
              ) : (
                <FontAwesomeIcon icon={faCaretRight} />
              )}{" "}
              Courses with Recent Attendance Issues
            </button>
            {showAttendanceCourses && (
              <ul className="mt-2 list-disc list-inside">
                {failingAttendanceCourses.map((course) => {
                  const relatedCourse = courseOfferings.find((offering) => {
                    return offering.course_offering_code == course;
                  });

                  return (
                    <li
                      key={relatedCourse.course_offering_code}
                      className="mb-2"
                    >
                      <Link
                        to={`/course/${relatedCourse.course_offering_code}`}
                        className="text-blue-500 hover:underline"
                        state={{ course: relatedCourse }} // Pass relatedCourse as state
                      >
                        {relatedCourse.course_offering_code} -{" "}
                        {relatedCourse.course_code}:{" "}
                        {relatedCourse.Course.course_name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
