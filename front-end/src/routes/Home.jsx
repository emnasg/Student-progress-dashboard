import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import CourseList from "../ui/CourseList";
import CourseUpdatesReport from "../ui/CourseUpdatesReport";
import FailingAttendanceReport from "../ui/FailingAttendanceReport";
import FailingGradesReport from "../ui/FailingGradesReport";
import Navbar from "../ui/NavBar";
import StudentTable from "../ui/StudentTable";

// This is home page
export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();

  // State for CSV upload modal
  const [showCsvModal, setShowCsvModal] = useState(false);

  // Student and Course Offerings State
  const [students, setStudents] = useState([]);
  const [courseOfferings, setCourseOfferings] = useState([]);

  // Failing Courses and Attendance Collapsible State
  const [showFailingCourses, setShowFailingCourses] = useState(false);
  const [showAttendanceCourses, setShowAttendanceCourses] = useState(false);

  useEffect(() => {
    // Check if coming from the login page
    if (location.state?.fromLogin) {
      setShowCsvModal(true);
    }
  }, [location.state]);

  const handleCsvUploadNav = () => {
    setShowCsvModal(false);
    navigate("/csv");
  };

  const handleSkipCsvUpload = () => {
    setShowCsvModal(false);
  };

  // Fetch students from the API
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = sessionStorage.getItem("authToken");

        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await fetch("http://localhost:3000/students", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch students");
        }

        const data = await response.json();

        setStudents(data.data);
      } catch (error) {
        console.error("Error fetching students:", error);
      }
    };

    fetchStudents();
  }, []);

  useEffect(() => {
    const fetchCoursesWithNames = async () => {
      try {
        const token = sessionStorage.getItem("authToken");
        const userId = sessionStorage.getItem("user_id");

        if (!token) {
          throw new Error("No authentication token found");
        }

        // Fetch all course offerings
        const courseOfferingsResponse = await fetch(
          "http://localhost:3000/course-offerings",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!courseOfferingsResponse.ok) {
          throw new Error("Failed to fetch course offerings");
        }

        const courseOfferingsData = await courseOfferingsResponse.json();
        const courseOfferings = courseOfferingsData.data;

        // Filter course offerings by user_id
        const filteredCourseOfferings = courseOfferings.filter(
          (course) => course.user_id == userId
        );

        setCourseOfferings(filteredCourseOfferings);
      } catch (error) {
        console.error("Error fetching courses with names:", error);
      }
    };

    fetchCoursesWithNames();
  }, []);

  // Filter students based on non-archived course offerings
  const filteredStudents = students.map((student) => {
    const filteredEnrollments = student.enrollment_ids.filter((enrollment) =>
      courseOfferings.some(
        (course) =>
          course.course_offering_code === enrollment.course_offering_code &&
          course.archived === false
      )
    );

    // Return a new student object with only the filtered enrollments
    return {
      ...student,
      enrollment_ids: filteredEnrollments,
    };
  }).filter((student) => student.enrollment_ids.length > 0); // Ensure students with no valid enrollments are excluded


  return (
    <>
      {/* CSV Upload Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full">
            <h2 className="text-xl font-bold mb-4">Upload CSV</h2>
            <p className="mb-4">
              Would you like to upload one or more CSV files?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleSkipCsvUpload}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                No
              </button>
              <button
                onClick={handleCsvUploadNav}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

      <Navbar students={students} courses={courseOfferings} />
      {courseOfferings.length > 0 ? (
        <>
          <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
            <h1 className="text-3xl font-bold mt-5">Flash Report</h1>
          </div>
          <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
            <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
              <FailingGradesReport
                showFailingCourses={showFailingCourses}
                setShowFailingCourses={setShowFailingCourses}
                students={students}
                courseOfferings={courseOfferings}
              />
              <FailingAttendanceReport
                showAttendanceCourses={showAttendanceCourses}
                setShowAttendanceCourses={setShowAttendanceCourses}
                students={students}
                courseOfferings={courseOfferings}
              />
            </div>
          </div>

          <hr className="border-t border-gray-300 my-2" />

          <CourseUpdatesReport courseOfferings={courseOfferings} />

          <hr className="border-t border-gray-300 my-2" />

          <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
            {/* Courses Section */}

            <div className="w-1/2 border-gray-300 pl-5">
              <h2 className="text-xl font-bold mb-4">Your courses:</h2>
              <CourseList
                courseOfferings={courseOfferings}
                setCourseOfferings={setCourseOfferings}
              />
            </div>

            {/* Sidebar for Students */}
            <div className="w-1/2 border-l border-gray-300 pl-5">
              <h2 className="text-xl font-bold mb-4">
                Students with grade issues:
              </h2>
              <StudentTable students={filteredStudents} />
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">
              No courses have been uploaded
            </h1>
            <Link to="/csv">
              <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                Upload CSV
              </button>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}