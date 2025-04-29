import React from 'react';
import { useLocation, useParams } from 'react-router-dom';
import Navbar from "../ui/NavBar";

export default function StudentDetails() {
  const { id } = useParams();
  const location = useLocation();
  const studentData = location.state?.studentData; // Access the passed state

  if (!studentData) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4">Student Not Found</h1>
          <p>No student data was passed to this page.</p>
          <p>Student ID from URL: {id}</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">{studentData.first_name} {studentData.last_name}</h1>
        <p className="mb-2"><strong>Student ID:</strong> {studentData.org_defined_id}</p>
        {/* You can now access all properties of the passed studentData object */}
        {/* For example: */}
        {/* {studentData.email && <p className="mb-2"><strong>Email:</strong> {studentData.email}</p>} */}
      </div>
    </>
  );
}