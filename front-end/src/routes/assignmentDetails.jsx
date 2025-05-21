import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../ui/NavBar"; // Assuming Navbar is in '../ui/NavBar'

export default function AssignmentDetails() {
  const { courseOfferingCode, assignmentName } = useParams();
  const [assignmentDetails, setAssignmentDetails] = useState(null);
  const [studentAssignmentGrades, setStudentAssignmentGrades] = useState([]); // New state for student grades on this assignment
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("authToken");

  console.log(
    "AssignmentDetails component rendered. Initial state of assignmentDetails:",
    assignmentDetails
  );
  console.log(
    "URL Params: courseOfferingCode =",
    courseOfferingCode,
    "assignmentName =",
    assignmentName
  );

  useEffect(() => {
    console.log(
      "useEffect triggered in AssignmentDetails for course:",
      courseOfferingCode,
      "assignment:",
      assignmentName
    );

    const fetchAssignmentData = async () => {
      setLoading(true);
      setError("");
      console.log("Attempting to fetch assignment data...");

      if (!token) {
        setError("Unauthorized - login required.");
        setLoading(false);
        return;
      }

      if (!courseOfferingCode || !assignmentName) {
        setError("Missing course code or assignment name in URL.");
        setLoading(false);
        return;
      }

      try {
        console.log(
          `Workspaceing data from /course-students/course/${courseOfferingCode}`
        );
        const response = await fetch(
          `http://localhost:3000/course-students/course/${courseOfferingCode}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch course students data: ${errorText}`);
        }

        const rawData = await response.json();
        console.log("Raw data from /course-students/course endpoint:", rawData);

        if (!rawData.data) {
          console.warn("API response 'data' property is missing or null.");
          setError("Invalid data structure from API: 'data' property missing.");
          setLoading(false);
          return;
        }

        if (!rawData.data.data || !Array.isArray(rawData.data.data)) {
          console.warn(
            "API response 'rawData.data.data' is missing or not an array. Actual type of rawData.data.data:",
            typeof rawData.data.data
          );
          setError(
            "Invalid data structure from API: enrollments array not found."
          );
          setLoading(false);
          return;
        }

        const enrollmentsArray = rawData.data.data;

        let representativeAssignmentData = null;
        const decodedAssignmentName = decodeURIComponent(assignmentName);
        console.log("Decoded Assignment Name from URL:", decodedAssignmentName);

        if (enrollmentsArray.length === 0) {
          console.warn(
            "Enrollments array is empty. No enrollments to process."
          );
        } else {
          console.log(
            `Enrollments array contains ${enrollmentsArray.length} enrollments. Proceeding to loop.`
          );
        }

        const gradesForThisAssignment = []; // Temporary array to collect student grades for this assignment

        for (const enrollment of enrollmentsArray) {
          console.log(
            "Inside enrollment loop for enrollment_id:",
            enrollment.enrollment_id
          );

          if (Array.isArray(enrollment.Grade_Item)) {
            console.log(
              "Enrollment has Grade_Item array. Grade_Item count:",
              enrollment.Grade_Item.length
            );

            // Find the specific grade item for this assignment for the current student
            const studentAssignmentGradeItem = enrollment.Grade_Item.find(
              (item) => {
                console.log(
                  `   Comparing item_name: "${item.item_name}" (length: ${item.item_name.length}) with decodedAssignmentName: "${decodedAssignmentName}" (length: ${decodedAssignmentName.length})`
                );
                return (
                  item.item_name.toLowerCase().trim() ===
                  decodedAssignmentName.toLowerCase().trim()
                );
              }
            );

            if (studentAssignmentGradeItem) {
              // If this is the first time we find the representative assignment data, set it
              if (!representativeAssignmentData) {
                representativeAssignmentData = studentAssignmentGradeItem;
                console.log(
                  "Representative Assignment Data found:",
                  representativeAssignmentData
                );
              }
              // --- START OF UPDATED PERCENTAGE CALCULATION ---
              const currentPoints = studentAssignmentGradeItem.points || 0; // Default to 0 if null/undefined
              const maxPoints = studentAssignmentGradeItem.max_points || 0; // Default to 0 if null/undefined

              let gradePercentage = 0;
              if (maxPoints > 0) {
                // Only calculate if maxPoints is greater than 0 to avoid division by zero
                gradePercentage = (currentPoints / maxPoints) * 100;
              }
              // --- END OF UPDATED PERCENTAGE CALCULATION ---

              let flagColor = "transparent";
              if (gradePercentage < 60) {
                flagColor = "red";
              } else if (gradePercentage >= 60 && gradePercentage <= 75) {
                flagColor = "orange";
              }

              gradesForThisAssignment.push({
                studentId: enrollment.Student?.org_defined_id,
                firstName: enrollment.Student?.first_name,
                lastName: enrollment.Student?.last_name,
                grade: currentPoints, // Use the potentially defaulted currentPoints
                maxPoints: maxPoints, // Use the potentially defaulted maxPoints
                percentage: gradePercentage,
                flagColor: flagColor,
              });
              console.log(
                `Added grade for student ${enrollment.Student?.first_name}: ${studentAssignmentGradeItem.points}`
              );
            } else {
              console.log(
                `Assignment "${decodedAssignmentName}" not found for student ${enrollment.Student?.org_defined_id}.`
              );
            }
          } else {
            console.log(
              "Enrollment does NOT have a Grade_Item array or it's not an array for student:",
              enrollment.Student?.org_defined_id
            );
          }
        }

        // After iterating through all enrollments, set the states
        if (representativeAssignmentData) {
          setAssignmentDetails(representativeAssignmentData);
          setStudentAssignmentGrades(gradesForThisAssignment); // Set the collected student grades
          console.log(
            "Assignment details and student grades successfully set."
          );
        } else {
          setError(
            `Assignment "${decodedAssignmentName}" details not found in course "${courseOfferingCode}". This might be due to a case mismatch, whitespace, or missing data.`
          );
          console.warn(
            `Assignment "${decodedAssignmentName}" not found in fetched data for course ${courseOfferingCode}.`
          );
        }
      } catch (e) {
        console.error("Failed to fetch assignment details:", e);
        setError(
          e.message || "An unexpected error occurred while fetching data."
        );
      } finally {
        setLoading(false);
        console.log("Loading state set to false after fetch attempt.");
      }
    };

    if (courseOfferingCode && assignmentName && token) {
      fetchAssignmentData();
    } else {
      if (!token) {
        setError("Unauthorized - login required.");
      } else {
        setError("Missing course code or assignment name in URL.");
      }
      setLoading(false);
    }
  }, [courseOfferingCode, assignmentName, token]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex flex-col items-center justify-center h-screen text-lg text-gray-700">
          Loading assignment details...
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="flex flex-col items-center justify-center h-screen text-xl text-red-600">
          Error: {error}
        </div>
      </>
    );
  }

  if (!assignmentDetails) {
    return (
      <>
        <Navbar />
        <div className="flex flex-col items-center justify-center h-screen text-lg text-gray-700">
          Assignment details not found for "{decodeURIComponent(assignmentName)}
          ".
        </div>
      </>
    );
  }

  return (
    <>
        <Navbar />
        <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow-md mt-10">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">
                {assignmentDetails.item_name}
            </h1>
            <p className="text-gray-600 mb-2">
                Course Offering Code: <span className="font-semibold">{courseOfferingCode}</span>
            </p>
            <p className="text-gray-600 mb-4">
                Internal Item ID (Student-Specific): <span className="font-semibold">{assignmentDetails.item_id}</span>
            </p>
            <div className="border-t pt-4 mt-4">
                <p className="mt-2">Max Points: <span className="font-medium">{assignmentDetails.max_points || 'N/A'}</span></p>
                {assignmentDetails.Grade_Category && (
                    <p>Category: <span className="font-medium">{assignmentDetails.Grade_Category.category_name} ({assignmentDetails.Grade_Category.category_weight}%)</span></p>
                )}
            </div>

            <div className="mt-6 border-t pt-4">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Student Grades</h2>
                {studentAssignmentGrades.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Flag</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {studentAssignmentGrades.map((student, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            <Link
                                                to={`/student/${student.studentId}`}
                                                className="text-blue-600 hover:underline"
                                            >
                                                {student.studentId || 'N/A'}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {student.firstName} {student.lastName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {/* Ensure student.percentage is a number before calling toFixed() */}
                                            {student.grade} / {student.maxPoints}
                                            {typeof student.percentage === 'number' && ` (${student.percentage.toFixed(2)}%)`}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {student.flagColor !== 'transparent' && (
                                                <span
                                                    className={`inline-block w-4 h-4 rounded-full ${student.flagColor === 'red' ? 'bg-red-500' : 'bg-orange-400'}`}
                                                    title={`Grade: ${student.percentage.toFixed(2)}%`}
                                                ></span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-gray-600">No student grades found for this assignment.</p>
                )}
            </div>

            <div className="mt-6 text-center">
                <Link to={`/course/${courseOfferingCode}`} className="text-blue-500 hover:underline">
                    Back to Course Details
                </Link>
            </div>
        </div>
    </>
);
}
