import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from "../ui/NavBar";

export default function Students() {
  const location = useLocation();
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const allCourses = location.state?.allCourses || [];

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/students');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setAllStudents(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  console.log("Location object in Students:", location);
  console.log("All Students: ", allStudents);
  console.log("All Courses: ", allCourses);

  if (loading) {
    return <p>Loading students...</p>;
  }

  if (error) {
    return <p>Error loading students: {error}</p>;
  }

  return (
    <>
      <Navbar students={allStudents} courses={allCourses} /> 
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

