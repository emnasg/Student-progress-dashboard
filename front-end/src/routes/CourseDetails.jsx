import React from "react";
import { useParams, useLocation } from "react-router-dom";
import Navbar from "../ui/NavBar";

export default function CourseDetails() {
  const { courseOfferingCode } = useParams();
  const location = useLocation();
  const { course } = location.state || {};

  return (
    <>
      <Navbar />
      <div className="max-w-screen-lg mx-auto p-5">
        <h1 className="text-3xl font-bold mb-4">Course Details</h1>
        <div className="border rounded p-4 bg-gray-100">
          <p>
            <strong>Course Offering Code:</strong> {courseOfferingCode}
          </p>
          <p>
            <strong>Course Code:</strong> {course?.course_code || "N/A"}
          </p>
          <p>
            <strong>Course Name:</strong> {course?.Course.course_name || "N/A"}
          </p>
          <p>
            <strong>Archived:</strong> {course?.archived ? "Yes" : "No"}
          </p>
          {/* Add more course details here as needed */}
        </div>
      </div>
    </>
  );
}