
import React from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from "../ui/NavBar";

export default function Students() {
  const location = useLocation();
  const allStudents = location.state?.allStudents || [];
  
  return (
    <>
      <Navbar />
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">All Students</h1>
        {allStudents.length > 0 ? (
          <ul className="list-none pl-0">
            {allStudents.map((student) => (
              <li key={student.org_defined_id} className="mb-2">
                <div className="flex items-center">
                  <span className="mr-2">•</span>
                  <span className="w-32">{student.first_name}</span>
                  <span className="w-32">{student.last_name}</span>
                  <span className="w-32">W{student.org_defined_id}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No students found.</p>
        )}
      </div>
    </>
  );
}

