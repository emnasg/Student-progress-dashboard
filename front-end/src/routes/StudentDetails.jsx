import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import AttendanceTrendChart from '../ui/AttendanceChart';
import AttendanceComparisonChart from '../ui/AttendanceComparisonChart';
import AttendancePieChart from '../ui/AttendancePieChart';
import CollapsibleSection from '../ui/CollapsibleSection';
import CustomTabs from '../ui/CustomTabs';
import GradeCategoryChart from '../ui/GradeCategoryChart';
import GradeComparisonChart from '../ui/GradeComparisonChart';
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
    const [highestGrades, setHighestGrades] = useState({});
    const [isReportPopupVisible, setIsReportPopupVisible] = useState(false);
    const [aiReport, setAiReport] = useState(null);
    const [isAIReportLoading, setIsAIReportLoading] = useState(false);
    const [aiReportError, setAiReportError] = useState(null);

    //#endregion

    console.log("Location object in StudentDetails:", location);
    console.log("Student Data: ", studentData);
    console.log("Student ID from URL: ", id);

    //#region Fetching Student and Course Data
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
                    if (data.data && Array.isArray(data.data.data)) {
                        setEnrolledCourses(data.data.data);
                    } else if (Array.isArray(data.data)) {
                        setEnrolledCourses(data.data);
                    } else {
                        console.warn("Unexpected data structure for enrolled courses:", data);
                        setEnrolledCourses([]);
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
    //#endregion

    //#region Fetch Highest Grades
    const fetchHighestGradeForCourse = useCallback(async (courseOfferingCode) => {
        const token = sessionStorage.getItem("authToken");
        if (!token) {
            console.error("No authentication token found");
            return null;
        }
        try {
            const response = await fetch(`http://localhost:3000/course-students/highestFinalGrade/${courseOfferingCode}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            if (!response.ok) {
                const errorText = await response.text();
                console.error(`Error fetching highest grade for ${courseOfferingCode}:`, errorText);
                return null;
            }
            const data = await response.json();
            return data?.data?.highest_calculated_final_grade;
        } catch (error) {
            console.error(`Error fetching highest grade for ${courseOfferingCode}:`, error);
            return null;
        }
    }, []);

    useEffect(() => {
        const fetchAllHighestGrades = async () => {
            if (enrolledCourses && enrolledCourses.length > 0) {
                const grades = {};
                for (const enrollment of enrolledCourses) {
                    const highestGrade = await fetchHighestGradeForCourse(enrollment.course_offering_code);
                    if (highestGrade !== null) {
                        grades[enrollment.course_offering_code] = highestGrade;
                    }
                }
                setHighestGrades(grades);
                console.log("Fetched highest grades:", grades);
            }
        };

        fetchAllHighestGrades();
    }, [enrolledCourses, fetchHighestGradeForCourse]);

    //#endregion

    //#region AI Report Generation
    const fetchAIReport = useCallback(async () => {
        setIsAIReportLoading(true);
        setAiReportError(null);
        setAiReport(null); // Clear previous report

        try {
            const token = sessionStorage.getItem("authToken");
            if (!token) {
                throw new Error("No authentication token found");
            }
            const response = await fetch(`/askAI/${studentData.org_defined_id}`, { // Use studentData.org_defined_id
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch AI report');
            }
            const data = await response.json();
            setAiReport(data.data);
        } catch (error) {
            console.error('Error fetching AI report:', error);
            setAiReportError(error.message);
        } finally {
            setIsAIReportLoading(false);
        }
      }, [studentData?.org_defined_id]); //Dependency on studentData to ensure org_defined_id is available
    //#endregion
    //#region Loading and Error Handling
    if (loadingStudent || loadingCourses) {
        return <div>Loading...</div>;
    }

    if (errorStudent || errorCourses) {
        return <div>Error: {errorStudent || errorCourses}</div>;
    }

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

    //#region Report Popup Functions
    //open and close the report popup
    const openReportPopup = () => {
        setIsReportPopupVisible(true);
        fetchAIReport();
    };
    const closeReportPopup = () => {
        setIsReportPopupVisible(false);
    };
    //#endregion

    //#region Report Popup
    const AIReportPopup = ({ report, isLoading, error, onClose }) => (
        <div
            style={{
                position: 'fixed',
                top: '50%',
                eft: '50%',
                transform: 'translate(-50%, -50%)',
                backgroundColor: 'white',
                padding: '20px',
                border: '1px solid #ccc',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
                zIndex: 1000,
                width: '80%',
                maxWidth: '600px',
                maxHeight: '80vh', // Add max height for scrollable content
                overflowY: 'auto',
            }}>
            <h3>AI Generated Report:</h3>
            {isLoading && <p>Loading AI Report...</p>}
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {report && <pre style={{ whiteSpace: 'pre-wrap' }}>{report}</pre>}
            <button onClick={onClose}>Close</button>
        </div>
    );
    //#endregion

    //#region Data Processing for Summary Tab
    const courseGradeSummaryTable = enrolledCourses.map(enrollment => {
        const highestGradeForCourse = highestGrades[enrollment.course_offering_code];
        let gradePercentage = 'N/A';

        if (
            typeof enrollment.calculated_final_grade === 'number' &&
            highestGradeForCourse !== null &&
            highestGradeForCourse !== undefined &&
            highestGradeForCourse !== 0
        ) {
            gradePercentage = ((enrollment.calculated_final_grade / highestGradeForCourse) * 100).toFixed(1) + '%';
        }

        return {
            course: enrollment.Course_offering?.Course?.course_name || 'N/A',
            code: enrollment.Course_offering?.Course?.course_code || 'N/A',
            grade: enrollment.calculated_final_grade || 'N/A',
            percentage: gradePercentage
        };
    });
    //#endregion

    //#region Content for course tabs
    const generateCourseTabContent = (enrollment) => {
        console.log("Individual enrollment object:", enrollment);

        //group grade items by category
        //Ensure enrollment.Grade_Item is an array before calling reduce
        const gradesByCategory = (enrollment.Grade_Item || []).reduce((acc, item) => {
            const categoryName = item.Grade_Category?.category_name || 'Uncategorized';
            if (!acc[categoryName]) {
                acc[categoryName] = [];
            }
            acc[categoryName].push(item);
            return acc;
        }, {});

        const highestGrade = highestGrades[enrollment.course_offering_code];

        const determineGradeFlagColor = (studentGrade, highestGrade) => {
            if (highestGrade === null || highestGrade === undefined) {
                return null;
            }
            const percentage = (studentGrade / highestGrade) * 100;
            if (percentage < 60) {
                return '#E57373';
            } else if (percentage >= 60 && percentage <= 75) {
                return '#FFB74D';
            }
            return null;
        };

        const flagColor = determineGradeFlagColor(enrollment.calculated_final_grade, highestGrade);

        // Calculate the percentage compared to the highest mark
        let gradeComparisonPercentage = 'N/A';
        if (enrollment.calculated_final_grade !== null && enrollment.calculated_final_grade !== undefined &&
            highestGrade !== null && highestGrade !== undefined && highestGrade !== 0) {
            gradeComparisonPercentage = ((enrollment.calculated_final_grade / highestGrade) * 100).toFixed(1) + '% of the highest grade in the course';
        }
    
        console.log("Course Offering Code:", enrollment.course_offering_code);
        console.log("Student Grade:", enrollment.calculated_final_grade);
        console.log("Highest Grade:", highestGrade);
        console.log("Grade Flag Color:", flagColor);
        console.log("Grade Comparison Percentage:", gradeComparisonPercentage);
    
        //Attendance Flagging Logic (based on most recent 3 records)
        let attendanceFlagColor = null;
        if (enrollment.Attendance_Item && enrollment.Attendance_Item.length >= 2) {
            //Sort attendance items by date
            const sortedAttendance = [...enrollment.Attendance_Item].reverse();
            const recentThree = sortedAttendance.slice(0, 3);
            const isAbsent = (item) => item?.Attendance_Status?.status_code === 'A';

            let absentCount = 0;
            for (let i = 0; i < Math.min(recentThree.length, 3); i++) {
                if (isAbsent(recentThree[i])) {
                    absentCount++;
                }
            }

            if (absentCount === 3) {
                attendanceFlagColor = '#E57373';  //Red: A + A + A
            } else if (absentCount === 2) {
                attendanceFlagColor = '#FFB74D';  //Orange: Exactly two absences
            }
            //  else if (absentCount === 1) { // Removed: do not need a case for 1 absence.
            //     attendanceFlagColor = null;  //No flag for only one absence
            // }
        }
        console.log(`Course: ${enrollment.Course_offering?.Course?.course_name}, Attendance Flag Color: ${attendanceFlagColor}`);

        return (
            <div className="mt-4 print:mt-6 print:p-4 print:bg-white print:leading-relaxed print:break-inside-avoid">
                <h2 className="text-xl font-semibold mb-2 print:text-2xl">{enrollment.Course_offering?.Course?.course_name}</h2>
                <p>Course Code: {enrollment.Course_offering?.Course?.course_code}</p>
                <p>Offering Code: {enrollment.course_offering_code}</p>
                <p>Date Added: {enrollment.date_added ? new Date(enrollment.date_added).toLocaleDateString() : 'N/A'}</p>
                <p className="font-bold mt-5 text-lg">
                    Final Grade: {enrollment.calculated_final_grade || 'N/A'}
                    {highestGrade !== null && highestGrade !== undefined && highestGrade !== 0 && enrollment.calculated_final_grade !== null && enrollment.calculated_final_grade !== undefined && ` (${gradeComparisonPercentage})`}
                </p>
    
                {/* Collapsible Section for Grades */}
                {Object.entries(gradesByCategory).length > 0 ? (
                    <CollapsibleSection title="View Grade Breakdown by Category" defaultOpen={false} flagColor={flagColor}>
                        <div className="mt-4 print:mt-6 print:p-4 print:bg-white print:leading-relaxed print:break-inside-avoid">
                            {Object.entries(gradesByCategory).map(([categoryName, items]) => (
                                <div key={categoryName} className="mb-8 p-4 border rounded-lg shadow-md bg-white print:shadow-none print:border print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                                    {/* GradeCategoryChart for each category */}
                                    <GradeCategoryChart categoryItems={items} categoryName={categoryName} />
                                </div>
                            ))}
                        </div>
                    </CollapsibleSection>
                ) : (
                    <p className="mt-4 text-gray-600 print:text-black">No grade items available for this course.</p>
                )}

                {/* Collapsible Section for Attendance */}
                {enrollment.Attendance_Item && enrollment.Attendance_Item.length > 0 ? (
                    <CollapsibleSection title="View Attendance Trend" defaultOpen={false} flagColor={attendanceFlagColor}>
                        {/* This div wraps the attendance charts */}
                        <div className="mt-6 mb-8 p-4 border rounded-lg shadow-md bg-white print:shadow-none print:border print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                            <h3 className="text-lg font-semibold mb-2 text-center print:text-xl">Attendance Trend Chart</h3>
                            <AttendanceTrendChart attendanceItems={enrollment.Attendance_Item} />
                        </div>
                        <div className="mt-6 mb-8 p-4 border rounded-lg shadow-md bg-white print:shadow-none print:border print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                            <h3 className="text-lg font-semibold mb-2 text-center print:text-xl">Attendance Distribution</h3>
                            {/* Pie Chart for Attendance */}
                            <AttendancePieChart attendanceItems={enrollment.Attendance_Item} />
                        </div>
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
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-8 print:gap-4 print:mt-2 print:p-2 print:bg-white print:leading-relaxed">
            <div className="col-span-full flex justify-center mt-4 print:mt-2">
                <button onClick={openReportPopup} disabled={isAIReportLoading || !studentData?.org_defined_id}>
                    Generate Report
                </button>
            </div>
            {/* Course Grade Summary (Table/List) */}
            <div className="p-4 border rounded-lg shadow-md bg-white print:shadow-none print:border print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                <h2 className="text-xl font-semibold mb-4 text-center print:text-lg">Course Grade Summary</h2>
                {enrolledCourses.length > 0 ? (
                    <div className="overflow-x-auto print:overflow-visible">
                        <table className="min-w-full bg-white print:w-full print:text-xs">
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
                                        <td className="py-2 px-4 border-b">
                                            {item.grade}
                                            {item.percentage && item.percentage !== 'N/A' && ` (${item.percentage})`}
                                        </td>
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
            <div className="p-4 border rounded-lg shadow-md bg-white col-span-full md:col-span-2 print:shadow-none print:border print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                <h2 className="text-xl font-semibold mb-4 text-center print:text-lg">Final Grade Comparison</h2>
                {enrolledCourses.length > 0 ? (
                    <GradeComparisonChart enrolledCourses={enrolledCourses} />
                ) : (
                    <p className="text-center text-gray-500">Not enrolled in any courses to compare grades.</p>
                )}
            </div>

            {/* Attendance Comparison (Line Chart) */}
            <div className="p-4 border rounded-lg shadow-md bg-white col-span-full print:shadow-none print:border print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                <h2 className="text-xl font-semibold mb-4 text-center print:text-lg">Attendance Trend Comparison</h2>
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
                
                {isReportPopupVisible && (
                    <AIReportPopup
                        report={aiReport}
                        isLoading={isAIReportLoading}
                        error={aiReportError}
                        onClose={closeReportPopup}/>
                )}
            </div>
        </>
    );
    //#endregion
}
