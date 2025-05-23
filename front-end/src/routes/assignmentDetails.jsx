import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import GradeComparisonChart from "../ui/GradeComparisonChart";
import Navbar from "../ui/NavBar";

export default function AssignmentDetails() {
  const { courseOfferingCode, assignmentName } = useParams();
  const [assignmentDetails, setAssignmentDetails] = useState(null);
  const [studentAssignmentGrades, setStudentAssignmentGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("authToken");

  useEffect(() => {
    const fetchAssignmentData = async () => {
      setLoading(true);
      setError("");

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

        if (!rawData.data) {
          setError("Invalid data structure from API: 'data' property missing.");
          setLoading(false);
          return;
        }

        if (!rawData.data.data || !Array.isArray(rawData.data.data)) {
          setError(
            "Invalid data structure from API: enrollments array not found."
          );
          setLoading(false);
          return;
        }

        const enrollmentsArray = rawData.data.data;

        let representativeAssignmentData = null;
        const decodedAssignmentName = decodeURIComponent(assignmentName);

        const gradesForThisAssignment = []; //Temporary array to collect student grades for this assignment

        for (const enrollment of enrollmentsArray) {
          //Ensure Student object exists before accessing its properties
          if (!enrollment.Student) {
            continue; //Skip this enrollment if student data is missing
          }

          if (Array.isArray(enrollment.Grade_Item)) {
            //Find the specific grade item for this assignment for the current student
            const studentAssignmentGradeItem = enrollment.Grade_Item.find(
              (item) => {
                return (
                  item.item_name.toLowerCase().trim() ===
                  decodedAssignmentName.toLowerCase().trim()
                );
              }
            );

            if (studentAssignmentGradeItem) {
              //If this is the first time we find the representative assignment data, set it
              if (!representativeAssignmentData) {
                representativeAssignmentData = studentAssignmentGradeItem;
              }
              
              const currentPoints = studentAssignmentGradeItem.points || 0;
              const maxPoints = studentAssignmentGradeItem.max_points || 0;

              let gradePercentage = 0;
              if (maxPoints > 0) {
                gradePercentage = (currentPoints / maxPoints) * 100;
              }

              let flagColor = "transparent";
              if (gradePercentage < 60) {
                flagColor = "red";
              } else if (gradePercentage >= 60 && gradePercentage <= 75) {
                flagColor = "orange";
              }

              gradesForThisAssignment.push({
                studentId: enrollment.Student.org_defined_id,
                firstName: enrollment.Student.first_name,
                lastName: enrollment.Student.last_name,
                studentName: `${enrollment.Student.first_name} ${enrollment.Student.last_name}`, //Added for Y-axis label in chart
                grade: currentPoints, //This is the score that needs to be checked for 0
                maxPoints: maxPoints,
                percentage: gradePercentage,
                flagColor: flagColor,
                unfilledPercentage: 100 - gradePercentage //Added for the chart's 'unfilled' bar
              });
            } else {
              //If assignment is not found for a student, it means they didn't have a grade item for it.
              //We should still include them in the table, potentially with a 0 grade, to highlight non-submission.
              gradesForThisAssignment.push({
                studentId: enrollment.Student.org_defined_id,
                firstName: enrollment.Student.first_name,
                lastName: enrollment.Student.last_name,
                studentName: `${enrollment.Student.first_name} ${enrollment.Student.last_name}`,
                grade: 0, //Default to 0 points if assignment grade item is missing
                maxPoints: (representativeAssignmentData ? representativeAssignmentData.max_points : 0) || 0, //Use max_points from representative data or default to 0
                percentage: 0, //0% if grade item is missing
                flagColor: 'red', //Flag as red since it's effectively a 0
                unfilledPercentage: 100 //Fully unfilled
              });
            }
          } else {
            //Also include students without any grade items, assuming 0 for this assignment
            gradesForThisAssignment.push({
                studentId: enrollment.Student.org_defined_id,
                firstName: enrollment.Student.first_name,
                lastName: enrollment.Student.last_name,
                studentName: `${enrollment.Student.first_name} ${enrollment.Student.last_name}`,
                grade: 0,
                maxPoints: (representativeAssignmentData ? representativeAssignmentData.max_points : 0) || 0,
                percentage: 0,
                flagColor: 'red',
                unfilledPercentage: 100
            });
          }
        }

        //After iterating through all enrollments, set the states
        if (representativeAssignmentData) {
          setAssignmentDetails(representativeAssignmentData);
          //Sort the grades: optional, but often useful for tables
          gradesForThisAssignment.sort((a, b) => a.lastName.localeCompare(b.lastName));
          setStudentAssignmentGrades(gradesForThisAssignment);
        } else {
          setError(
            `Assignment "${decodedAssignmentName}" details not found in course "${courseOfferingCode}". This might be due to a case mismatch, whitespace, or missing data.`
          );
        }
      } catch (e) {
        setError(
          e.message || "An unexpected error occurred while fetching data."
        );
      } finally {
        setLoading(false);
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
          Assignment details not found for "{decodeURIComponent(assignmentName)}".
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-6 mt-10">
        <div className="bg-white p-6 rounded shadow-md mb-6">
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
        </div>

        {/* Flex container for two columns: table and chart */}
        <div className="flex flex-wrap -mx-3 print:flex-col print:block print:mx-0">
          <div className="w-full lg:w-1/2 px-3 mb-6 lg:mb-0 print:w-full print:px-0 print:mb-2 print:break-inside-avoid print:page-break-inside-avoid">
            <div className="bg-white p-6 rounded shadow-md h-full flex flex-col print:p-2 print:rounded-none print:shadow-none print:bg-white">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 print:text-lg print:mb-2">Student Grades</h2>
              {studentAssignmentGrades.length > 0 ? (
                <div className="overflow-x-auto flex-grow print:overflow-visible print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                  <table className="min-w-full divide-y divide-gray-200 print:w-full print:text-xs print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                    <thead className="bg-gray-50 print:table-header-group">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Flag</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200 print:break-inside-avoid">
                      {studentAssignmentGrades.map((student, index) => {
                        const isZeroGrade = student.grade === 0;
                        const tdClass = isZeroGrade ? "bg-[#E57373] print:bg-[#E57373]" : "";
                        return (
                          <tr
                            key={index}
                            className="hover:bg-gray-50"
                          >
                            <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 ${tdClass}`}>
                              <Link
                                to={`/student/${student.studentId}`}
                                className="text-blue-600 hover:underline"
                              >
                                {student.studentId || 'N/A'}
                              </Link>
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm text-gray-700 ${tdClass}`}>
                              {student.firstName} {student.lastName}
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm text-gray-700 ${tdClass}`}>
                              {student.grade} / {student.maxPoints}
                              {typeof student.percentage === 'number' && ` (${student.percentage.toFixed(2)}%)`}
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm text-gray-700 ${tdClass}`}>
                              {student.flagColor !== 'transparent' && (
                                <span
                                  className={`inline-block w-4 h-4 rounded-full ${student.flagColor === 'red' ? 'bg-red-500' : 'bg-orange-400'}`}
                                  title={`Grade: ${student.percentage.toFixed(2)}%`}
                                ></span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-600">No student grades found for this assignment.</p>
              )}
            </div>
          </div>

          {/* Right Column: Grade Comparison Chart */}
          <div className="w-full lg:w-1/2 px-3 print:w-full print:px-0 print:break-inside-avoid print:page-break-inside-avoid print:page-break-before-always">
            <GradeComparisonChart
              gradesData={studentAssignmentGrades}
              dataKey="percentage"
              yAxisKey="studentName"
              xAxisLabel="Assignment Grade (%)"
              chartTitle="Student Assignment Grades Comparison"
              unfilledDataKey="unfilledPercentage" //Pass this to enable the grey background bar
            />
          </div>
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
