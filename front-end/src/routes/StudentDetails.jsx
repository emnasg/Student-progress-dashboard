import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import AttendanceTrendChart from '../ui/AttendanceChart'; // For individual course attendance trend
import AttendanceComparisonChart from '../ui/AttendanceComparisonChart'; // For summary tab attendance comparison
import CollapsibleSection from '../ui/CollapsibleSection';
import CustomTabs from '../ui/CustomTabs';
import GradeCategoryChart from '../ui/GradeCategoryChart';
import GradeComparisonChart from '../ui/GradeComparisonChart'; // NEW: Import GradeComparisonChart
import Navbar from "../ui/NavBar";
import StudentNotesTable from '../ui/StudentNotesTable';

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
        //#region fetch student details based on student ID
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
        //#endregion

        //#region fetch enrolled courses based on student ID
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
                    // Assuming data structure is { data: { data: [...] } } based on your logs
                    if (data.data && Array.isArray(data.data.data)) {
                        setEnrolledCourses(data.data.data);
                    } else if (Array.isArray(data.data)) { // Fallback if data.data is directly the array
                        setEnrolledCourses(data.data);
                    } else {
                        console.warn("Unexpected data structure for enrolled courses:", data);
                        setEnrolledCourses([]); // Default to empty array
                    }
                }
            } catch (error) {
                console.error("Error fetching enrolled courses:", error);
                setErrorCourses(error.message);
            } finally {
                setLoadingCourses(false);
            }
        };
        //#endregion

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

    //#region Data Processing for Summary Tab
    // Course Grade Summary (table format for clarity) - GradesData is now inside GradeComparisonChart
    const courseGradeSummaryTable = enrolledCourses.map(enrollment => ({
        course: enrollment.Course_offering?.Course?.course_name || 'N/A',
        code: enrollment.Course_offering?.Course?.course_code || 'N/A',
        grade: enrollment.calculated_final_grade || 'N/A',
    }));
    //#endregion

    //#region Content for course tabs
    const generateCourseTabContent = (enrollment) => {
        console.log("Individual enrollment object:", enrollment); //log for verification

        //group grade items by category
        // Ensure enrollment.Grade_Item is an array before calling reduce
        const gradesByCategory = (enrollment.Grade_Item || []).reduce((acc, item) => {
            const categoryName = item.Grade_Category?.category_name || 'Uncategorized';
            if (!acc[categoryName]) {
                acc[categoryName] = [];
            }
            acc[categoryName].push(item);
            return acc;
        }, {});

        return (
            <div className="mt-4">
                <h2 className="text-xl font-semibold mb-2">{enrollment.Course_offering?.Course?.course_name}</h2>
                <p>Course Code: {enrollment.Course_offering?.Course?.course_code}</p>
                <p>Offering Code: {enrollment.course_offering_code}</p>
                <p>Date Added: {enrollment.date_added ? new Date(enrollment.date_added).toLocaleDateString() : 'N/A'}</p>
                <p className="font-bold mt-5 text-lg">Final Grade: {enrollment.calculated_final_grade || 'N/A'}</p>

                {/* Collapsible Section for Grades */}
                {Object.entries(gradesByCategory).length > 0 ? (
                    <CollapsibleSection title="View Grade Breakdown by Category" defaultOpen={false}>
                        <div className="mt-4"> {/* This div wraps the grade charts when opened */}
                            {Object.entries(gradesByCategory).map(([categoryName, items]) => (
                                <div key={categoryName} className="mb-8 p-4 border rounded-lg shadow-md bg-white">
                                    {/* GradeCategoryChart for each category */}
                                    <GradeCategoryChart categoryItems={items} categoryName={categoryName} />
                                </div>
                            ))}
                        </div>
                    </CollapsibleSection>
                ) : (
                    <p className="mt-4 text-gray-600">No grade items available for this course.</p>
                )}

                {/* Collapsible Section for Attendance */}
                {enrollment.Attendance_Item && enrollment.Attendance_Item.length > 0 ? (
                    <CollapsibleSection title="View Attendance Trend" defaultOpen={false}>
                        {/* This div wraps the attendance chart when opened */}
                        <div className="mt-6 mb-8 p-4 border rounded-lg shadow-md bg-white">
                            <AttendanceTrendChart attendanceItems={enrollment.Attendance_Item} />
                        </div>
                        {/* attendance list, remove if not needed */}
                        {enrollment.Attendance_Item && enrollment.Attendance_Item.length > 0 && (
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold mb-2">Attendance List</h3>
                                <ul className="list-disc pl-5">
                                    {enrollment.Attendance_Item.map(attendance => (
                                        <li key={attendance.attendance_id} className="mb-1 text-gray-700">
                                            Session: <span className="font-medium">{attendance.session_name || 'N/A'}</span>, Status: <span className={`font-bold ${attendance.Attendance_Status?.status_code === 'P' ? 'text-green-600' : 'text-red-600'}`}>{attendance.Attendance_Status?.status_code || 'N/A'}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </CollapsibleSection>
                ) : (
                    <p className="mt-6 text-gray-600">No attendance data available for this course.</p>
                )}
            </div>
        );
    };
    //#endregion

    //#region summary tab content
    const summaryContent = (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-8">

            {/* Course Grade Summary (Table/List) */}
            <div className="p-4 border rounded-lg shadow-md bg-white">
                <h2 className="text-xl font-semibold mb-4 text-center">Course Grade Summary</h2>
                {enrolledCourses.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead>
                                <tr>
                                    <th className="py-2 px-4 border-b text-left">Course Name</th>
                                    <th className="py-2 px-4 border-b text-left">Grade</th>
                                </tr>
                            </thead>
                            <tbody>
                                {courseGradeSummaryTable.map((item, index) => (
                                    <tr key={index}>
                                        <td className="py-2 px-4 border-b">{item.course}</td>
                                        <td className="py-2 px-4 border-b">{item.grade}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-center text-gray-500">Not enrolled in any courses yet.</p>
                )}
            </div>

            {/* Final Grade Comparison (Chart) */}
            <div className="p-4 border rounded-lg shadow-md bg-white col-span-full md:col-span-2">
                <h2 className="text-xl font-semibold mb-4 text-center">Final Grade Comparison</h2>
                {enrolledCourses.length > 0 ? (
                    <GradeComparisonChart enrolledCourses={enrolledCourses} />
                ) : (
                    <p className="text-center text-gray-500">Not enrolled in any courses to compare grades.</p>
                )}
            </div>

            {/* Attendance Comparison (Line Chart) */}
            <div className="p-4 border rounded-lg shadow-md bg-white col-span-full">
                <h2 className="text-xl font-semibold mb-4 text-center">Attendance Trend Comparison</h2>
                {enrolledCourses.length > 0 ? (
                    <AttendanceComparisonChart enrolledCourses={enrolledCourses} />
                ) : (
                    <p className="text-center text-gray-500">No attendance data to compare.</p>
                )}
            </div>
        </div>
    );
    //#endregion

    //#region tabStudentNotes content
    const tabStudentNotes = (
        <div>

            <StudentNotesTable selectedStudentId={id}></StudentNotesTable>
            
        </div>
    );
    //#endregion    

    //#region tab names
    const tabsData = [
        { label: 'Summary', content: summaryContent },
        { label: 'Notes', content: tabStudentNotes },
        ...(enrolledCourses.map(enrollment => ({
            label: enrollment.Course_offering?.Course?.course_name || 'No Course Name',
            content: generateCourseTabContent(enrollment),
        }))),        
    ];
    //#endregion

    //#region render components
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
    //#endregion
}
