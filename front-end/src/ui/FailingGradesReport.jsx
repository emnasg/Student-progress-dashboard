import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown, faCaretRight } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

export default function FailingGradesReport({
  showFailingCourses,
  setShowFailingCourses,
  students,
  courseOfferings,
}) {
  const [failingCourses, setFailingCourses] = useState([]);

  useEffect(() => {
    const fetchFailingCourses = async () => {
      try {
        const token = sessionStorage.getItem("authToken");
        if (!token) {
          throw new Error("No authentication token found");
        }

        const courseMap = new Map();
        const failingCoursesSet = new Set(); // Temporary set to store unique failing courses

        for (const student of students) {
          for (const enrollment of student.enrollment_ids) {
            const { calculated_final_grade, course_offering_code } = enrollment;

            // Fetch course details if not already fetched
            if (!courseMap.has(course_offering_code)) {
              const response = await fetch(
                `http://localhost:3000/course-offerings/${course_offering_code}`,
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
                  `Failed to fetch course details for ${course_offering_code}`
                );
              }

              const courseDetails = await response.json();
              courseMap.set(course_offering_code, courseDetails);
            }

            const courseDetails = courseMap.get(course_offering_code);

            // Skip archived courses
            if (courseDetails?.data?.archived) {
              continue;
            }

            // Determine if the grade is failing
            const maxGrade = Math.max(
              ...students.flatMap((s) =>
                s.enrollment_ids
                  .filter(
                    (e) => e.course_offering_code === course_offering_code
                  )
                  .map((e) => e.calculated_final_grade)
              )
            );

            if (
              calculated_final_grade < maxGrade * 0.4 ||
              calculated_final_grade < 60
            ) {
              failingCoursesSet.add(course_offering_code); // Add course code to the set
            }
          }
        }

        // Convert the set of failing course codes to course details
        const failingCoursesArray = Array.from(failingCoursesSet).map((code) =>
          courseMap.get(code)
        );

        setFailingCourses(failingCoursesArray); // Update state once with the final list
      } catch (error) {
        console.error("Error fetching failing courses:", error);
      }
    };

    fetchFailingCourses();
  }, [students]);


  return (
    <div>
      <p className="text-lg">
        There are <span className="font-bold">{failingCourses.length}</span>{" "}
        courses with students whose grades are cause for concern.
      </p>

      {/* Collapsible section for Failing Grades */}
      <div className="max-w-screen-lg mx-auto p-5">
        <button
          className="w-full text-left px-4 py-2 rounded font-semibold bg-cyan-500 text-white"
          onClick={() => setShowFailingCourses(!showFailingCourses)}
        >
          {showFailingCourses ? (
            <FontAwesomeIcon icon={faCaretDown} />
          ) : (
            <FontAwesomeIcon icon={faCaretRight} />
          )}{" "}
          Courses with Failing Students
        </button>
        {showFailingCourses && ( // Render the list only if showFailingCourses is true
          <ul className="mt-4">
            {failingCourses
              .map((course) => {
                const relatedCourse = courseOfferings.find(
                  (offering) =>
                    offering.course_offering_code ===
                    course.data.course_offering_code
                );
                return (
                  <li key={course.data.course_offering_code} className="mb-2">
                    <Link
                      to={`/course/${course.data.course_offering_code}`}
                      className="text-blue-500 hover:underline"
                      state={{ course: relatedCourse }} // Pass relatedCourse as state
                    >
                      {course.data.course_offering_code} -{" "}
                      {course.data.course_code}:{" "}
                      {relatedCourse?.Course.course_name ||
                        "Unknown Course Name"}
                    </Link>
                  </li>
                );
              })}
          </ul>
        )}
      </div>
    </div>
  );
}
