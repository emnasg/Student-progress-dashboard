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
  const [apiEndpointBuilding, setApiEndpointBuilding] = useState(false);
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

        const data = await response.json();
        setStudentData(data.data);
      } catch (error) {
        console.error("Error fetching student details:", error);
        setErrorStudent(error.message);
      } finally {
        setLoadingStudent(false);
      }
    };

    //uncomment when the api endpoint "course_student/student/org_defined_id" is done
    const fetchEnrolledCourses = async () => {
      if (!id) return;
    
      setLoadingCourses(true);
      setErrorCourses(null);
      setApiEndpointBuilding(false);
      try {
        const token = sessionStorage.getItem("authToken");
        if (!token) {
          throw new Error("No authentication token found");
        }
    
        const response = await fetch(`http://localhost:3000/course-students/student/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
    
        if (!response.ok) {
          if (response.status === 404) {
            setApiEndpointBuilding(true);
          } else {
            const errorText = await response.text();
            console.error("Error fetching enrolled courses:", errorText);
            throw new Error(`Failed to fetch enrolled courses: Status ${response.status}`);
          }
        } else {
          const data = await response.json();
          setEnrolledCourses(data.data.data);
        }
      } catch (error) {
        console.error("Error fetching enrolled courses:", error);
        setErrorCourses(error.message);
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchStudentDetails();
    fetchEnrolledCourses();
  }, [id, studentData]);
  
  
  if (loadingStudent || loadingCourses) {
    return <div>Loading...</div>;
  }

  if (errorStudent || errorCourses) {
    return <div>Error: {errorStudent || errorCourses}</div>;
  }
  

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
          {enrolledCourses.map(enrollment => (
            <li key={enrollment.course_offering_code}>
            Course Code: {enrollment.Course_offering?.Course?.course_code} -
            Course Name: {enrollment.Course_offering?.Course?.course_name} -
            Offering Code: {enrollment.course_offering_code}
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