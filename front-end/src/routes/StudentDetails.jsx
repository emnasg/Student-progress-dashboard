import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import CustomTabs from '../ui/CustomTabs';
import Navbar from "../ui/NavBar";

export default function StudentDetails() {
  //#region Hooks and States
  const { id } = useParams();
  const location = useLocation();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [errorCourses, setErrorCourses] = useState(null);
  const [studentData, setStudentData] = useState(location.state?.studentData);
  const [loadingStudent, setLoadingStudent] = useState(!location.state?.studentData && id);
  const [errorStudent, setErrorStudent] = useState(null);
  const [apiEndpointBuilding, setApiEndpointBuilding] = useState(false); // New state
  //#endregion

  console.log("Location object in StudentDetails:", location);
  console.log("Student Data: ", studentData);
  console.log("Student ID from URL: ", id);

  useEffect(() => {
    const fetchStudentDetails = async () => {
      if (!id || studentData) return;

      setLoadingStudent(true);
      setErrorStudent(null);
      try {
        const token = sessionStorage.getItem("authToken");
        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await fetch(`http://localhost:3000/students/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Fetch Error Body:", errorText);
          throw new Error(`Failed to fetch student details: Status ${response.status}`);
        }

        const rawText = await response.text(); // Read as text
        console.log("Raw Response:", rawText);
        const data = JSON.parse(rawText); // Then parse
        setStudentData(data.data);
      } catch (error) {
        console.error("Error fetching student details:", error);
        setErrorStudent(error.message);
      } finally {
        setLoadingStudent(false);
      }
    };

    //uncomment when the api endpoint "course_student/student/org_defined_id" is done
    /*
    const fetchEnrolledCourses = async () => {
      if (!id) return;

      setLoadingCourses(true);
      setErrorCourses(null);
      setApiEndpointBuilding(false); // Reset this state on each attempt
      try {
        const token = sessionStorage.getItem("authToken");
        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await fetch(`/course_student/student/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          // Check for a specific status code that might indicate the endpoint doesn't exist (e.g., 404)
          if (response.status === 404) {
            setApiEndpointBuilding(true);
          } else {
            throw new Error("Failed to fetch enrolled courses");
          }
        } else {
          const data = await response.json();
          setEnrolledCourses(data);
        }
      } catch (error) {
        console.error("Error fetching enrolled courses:", error);
        setErrorCourses(error.message);
      } finally {
        setLoadingCourses(false);
      }
    };
    */

    fetchStudentDetails();
    //fetchEnrolledCourses();
  }, [id, studentData]);
  
  /*
  if (loadingStudent || loadingCourses) {
    return <div>Loading...</div>;
  }

  if (errorStudent || errorCourses) {
    return <div>Error: {errorStudent || errorCourses}</div>;
  }
  */

  //#region If studentData is not available after fetching or via state, show error
  if (!studentData) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4">Student Not Found</h1>
          <p>Could not retrieve student data for ID: {id}</p>
        </div>
      </>
    );
  }
  //#endregion

  //#region Tab Content Definitions

  const enrolledCoursesContent = (
    <div className="mt-4">
      <h2 className="text-xl font-semibold mb-2">Enrolled Courses</h2>
      {apiEndpointBuilding ? (
        <p className="text-yellow-500">The API endpoint for enrolled courses is currently being built!</p>
      ) : enrolledCourses.length > 0 ? (
        <ul>
          {enrolledCourses.map(course => (
            <li key={course.course_offering_code}>
              Course Code: {course.course_code} - Offering Code: {course.course_offering_code}
            </li>
          ))}
        </ul>
      ) : (
        <p>No enrolled courses found for this student.</p>
      )}
    </div>
  );

  const summaryContent = (
    <div className="mt-4">
      <div className="flex gap-40 items-center mb-4">
        <h2 className="text-xl font-semibold">Course Grade Summary</h2>
        <h2 className="text-xl font-semibold">Final Grade Comparison</h2>
        <h2 className="text-xl font-semibold">Attendance Comparison</h2>
      </div>
    </div>
  );

  const tabsData = [
    { label: 'Summary', content: summaryContent },
    { label: 'Courses', content: enrolledCoursesContent },
  ];

  //#endregion

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">
          Student Details for {studentData.first_name} {studentData.last_name} (ID: {studentData.org_defined_id})
        </h1>
        <CustomTabs tabs={tabsData} />
      </div>
    </>
  );
}
//#endregion