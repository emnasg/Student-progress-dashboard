import React from "react";
import { useParams } from "react-router-dom";
import Navbar from "../ui/NavBar";

export default function CourseDetails() {
  const { courseOfferingCode } = useParams();

  return (
    <>
      <Navbar />
      <div className="max-w-screen-lg mx-auto p-5">
        <h1 className="text-3xl font-bold mb-4">Course Details</h1>
        <div className="border rounded p-4 bg-gray-100">
          <p>
            <strong>Course Offering Code:</strong> {courseOfferingCode}
          </p>
          {/* Add more details here as needed */}
        </div>
      </div>
    </>
  );
}