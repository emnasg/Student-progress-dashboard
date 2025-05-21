import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import CustomTabs from '../ui/CustomTabs';
import Navbar from "../ui/NavBar";

const Courses = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const allCoursesFromState = location.state?.allCourses || [];
  const [courses, setCourses] = useState(allCoursesFromState);

  useEffect(() => {
    // If the data was not passed via state, or if it's empty, fetch it from the API
    if (allCoursesFromState.length === 0) {
      const fetchCourseOfferings = async () => {
        try {
          const token = sessionStorage.getItem("authToken");
          if (!token) {
            throw new Error("No authentication token found");
          }

          const response = await fetch("http://localhost:3000/course-offerings", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          if (!response.ok) {
            throw new Error("Failed to fetch courses");
          }

          const data = await response.json();
          setCourses(data.data);
        } catch (error) {
          console.error("Error fetching courses:", error);
          // Optionally set an error state to display a message to the user
        }
      };

      fetchCourseOfferings();
    }
  }, [allCoursesFromState.length]);

  const activeCourses = courses.filter(course => !course.archived);
  const archivedCourses = courses.filter(course => course.archived);

  const handleComplete = (courseOfferingCode) => {
    console.log(`Marking course ${courseOfferingCode} as complete`);
    setCourses(courses.map(course =>
      course.course_offering_code === courseOfferingCode ? { ...course, completed: true } : course
    ));
  };

  const handleArchive = (courseOfferingCode) => {
    console.log(`Archiving course ${courseOfferingCode}`);
    setCourses(courses.map(course =>
      course.course_offering_code === courseOfferingCode ? { ...course, archived: true } : course
    ));
  };

  const handleUnarchive = (courseOfferingCode) => {
    console.log(`Unarchiving course ${courseOfferingCode}`);
    setCourses(courses.map(course =>
      course.course_offering_code === courseOfferingCode ? { ...course, archived: false } : course
    ));
  };

  const activeCoursesContent = (
    <div className="mt-4 space-y-4">
      {activeCourses.map(course => (
        <div
          key={course.course_offering_code}
          className={`p-4 rounded shadow border ${course.completed ? 'bg-gray-200 text-gray-500' : 'bg-white'}`}
        >
          <h2 className="text-lg font-semibold">
            <button
              onClick={() => navigate(`/course/${course.course_offering_code}`)}
              className="text-blue-600 hover:underline"
            >
              {course.Course?.course_name || course.course_name} ({course.course_code}-{course.course_offering_code})
            </button>
          </h2>
          <p className="text-gray-600 mb-1">Instructor: {course.uploaded_by_name || 'Unknown'}</p>
          <p className="text-gray-600 mb-1">Date Added: {course.date_added ? new Date(course.date_added).toLocaleDateString() : 'N/A'}</p>
          <button
            onClick={() => handleArchive(course.course_offering_code)}
            className="px-4 py-1 mt-2 text-white bg-red-500 rounded hover:bg-red-600"
          >
            Archive
          </button>
        </div>
      ))}
      {activeCourses.length === 0 && <p className="text-gray-500">No active courses.</p>}
    </div>
  );

  const archivedCoursesContent = (
    <div className="mt-4 space-y-4">
      {archivedCourses.map(course => (
        <div
          key={course.course_offering_code}
          className={`p-4 rounded shadow border bg-gray-100 text-gray-700`}
        >
          <h2 className="text-lg font-semibold">
            {course.Course?.course_name || course.course_name} ({course.course_code}-{course.course_offering_code})
          </h2>
          <p className="text-gray-600 mb-1">Instructor: {course.uploaded_by_name || 'Unknown'}</p>
          <p className="text-gray-600 mb-1">Date Added: {course.date_added ? new Date(course.date_added).toLocaleDateString() : 'N/A'}</p>
          <button
            onClick={() => handleUnarchive(course.course_offering_code)}
            className="px-4 py-1 mt-2 text-white bg-blue-500 rounded hover:bg-blue-600"
          >
            Unarchive
          </button>
        </div>
      ))}
      {archivedCourses.length === 0 && <p className="text-gray-500">No archived courses.</p>}
    </div>
  );

  const tabsData = [
    { label: 'Active Courses', content: activeCoursesContent, count: activeCourses.length },
    { label: 'Archived Courses', content: archivedCoursesContent, count: archivedCourses.length },
  ];

  return (
    <>
      <Navbar />
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Courses</h1>
        <CustomTabs tabs={tabsData} />
      </div>
    </>
  );
};

export default Courses;
