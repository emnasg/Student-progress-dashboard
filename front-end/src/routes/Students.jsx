import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from "../ui/NavBar";

export default function Students() {
  const location = useLocation();
  const [students, setStudents] = useState([]); // Changed state variable name
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const allCourses = location.state?.allCourses || [];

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
        setStudents(data); // Updated state setter
      } catch (error) {
        console.error("Error fetching students:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  console.log("Location object in Students:", location);
  console.log("All Students: ", students); // Updated log to use 'students'
  console.log("All Courses: ", allCourses);

  if (loading) {
    return <p>Loading students...</p>;
  }

  if (error) {
    return <p>Error loading students: {error}</p>;
  }

  return (
    <>
      <Navbar students={students} courses={allCourses} /> {/* Updated prop name */}
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">All Students</h1>
        {students.length > 0 ? ( // Updated to use 'students'
          <ul className="list-none pl-0">
            {students.map((student) => ( // Updated to use 'students'
              <li key={student.org_defined_id} className="mb-2">
                <Link
                  to={{
                    pathname: `/student/${student.org_defined_id}`,
                    state: { studentData: student }
                  }}
                  className="flex items-center hover:underline cursor-pointer"
                >
                  <span className="mr-2">•</span>
                  <span className="w-32">{student.first_name}</span>
                  <span className="w-32">{student.last_name}</span>
                  <span className="w-32">W{student.org_defined_id}</span>
                </Link>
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

