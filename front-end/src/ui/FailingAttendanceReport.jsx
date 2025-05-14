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
          const attendanceItems = data?.data?.data[0]?.Attendance_Item || [];

          // Fetch course_offering_code for each attendance item's enrollment_id
          const attendanceByCourse = {};
          for (const item of attendanceItems) {
            const enrollmentId = item.enrollment_id;
            const courseResponse = await fetch(
              `http://localhost:3000/course-students/${enrollmentId}`,
              {
                method: "GET",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              }
            );

            if (!courseResponse.ok) {
              throw new Error(
                `Failed to fetch course data for enrollment ${enrollmentId}`
              );
            }

            const courseData = await courseResponse.json();
            const courseCode = courseData?.data?.data?.course_offering_code;

            if (courseCode) {
              if (!attendanceByCourse[courseCode]) {
                attendanceByCourse[courseCode] = [];
              }
              attendanceByCourse[courseCode].push(item);
            }
          }

          // Process each course's attendance items
          Object.values(attendanceByCourse).forEach((items) => {
            // Sort attendance items by date_added in descending order
            const sortedItems = items.sort(
              (a, b) => new Date(b.date_added) - new Date(a.date_added)
            );

            // Get the most recent 3 attendance items
            const recentItems = sortedItems.slice(0, 3);

            // Check for absences (status code "A") in the recent attendance items
            recentItems.forEach((item) => {
              if (item.Attendance_Status?.status_code === "A") {
                const courseOfferingCode = Object.keys(attendanceByCourse).find(
                  (key) => attendanceByCourse[key].includes(item)
                );
                if (courseOfferingCode) {
                  coursesWithRecentAbsences.add(courseOfferingCode);
                }
              }
            });
          });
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
