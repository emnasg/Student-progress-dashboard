import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";

import Navbar from "../ui/NavBar";
import StudentTable from "../ui/StudentTable";
import FailingGradesReport from "../ui/FailingGradesReport";
import FailingAttendanceReport from "../ui/FailingAttendanceReport";
import CourseUpdatesReport from "../ui/CourseUpdatesReport";
import CourseList from "../ui/CourseList";


// This is home page
export default function Home() {
    const location = useLocation();
    const navigate = useNavigate();

    // State for CSV upload modal
    const [showCsvModal, setShowCsvModal] = useState(false);

    // Student and Course Offerings State
    const [students, setStudents] = useState([]);
    const [courseOfferings, setCourseOfferings] = useState([]);


    // Search Terms State
    const [courseSearchTerm, setCourseSearchTerm] = useState("");
    const [studentSearchTerm, setStudentSearchTerm] = useState("");

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);

    // Dropdown State
    const [showArchived, setShowArchived] = useState(false);

    // Failing Courses and Attendance Collapsible State
    const [showFailingCourses, setShowFailingCourses] = useState(false);
    const [showAttendanceCourses, setShowAttendanceCourses] = useState(false);

    useEffect(() => {
        // Check if coming from the login page
        if (location.state?.fromLogin) {
            setShowCsvModal(true);
        }
    }, [location.state]);

    const handleCsvUploadNav = () => {
        setShowCsvModal(false);
        navigate("/csv");
    };

    const handleSkipCsvUpload = () => {
        setShowCsvModal(false);
    };

    // Fetch students from the API
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const response = await fetch("http://localhost:3000/students");
                if (!response.ok) {
                    throw new Error("Failed to fetch students");
                }
                const data = await response.json();
                setStudents(data);
            } catch (error) {
                console.error("Error fetching students:", error);
            }
        };

        fetchStudents();
    }, []);

    // Fetch courses from the API
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await fetch("http://localhost:3000/course-offerings");
                if (!response.ok) {
                    throw new Error("Failed to fetch courses");
                }
                const data = await response.json();
                setCourseOfferings([
                    ...data,
                    {
                        course_offering_code: "CO123",
                        course_code: "CS101",
                        course_name: "Introduction to Computer Science",
                        date_added: "2025-04-01T12:24:54.964Z", // More than two weeks ago
                        archived: false,
                    },
                    {
                        course_offering_code: "CO124",
                        course_code: "CS102",
                        course_name: "Data Structures",
                        date_added: "2025-03-15T10:00:00.000Z", // More than two weeks ago
                        archived: false, // Not archived
                    },
                ]);
            } catch (error) {
                console.error("Error fetching courses:", error);
            }
        };

        fetchCourses();
    }, []);

    // Filter students based on the search term
    const filteredStudents = students.filter(
        (student) =>
            student.first_name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
            student.last_name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
            student.org_defined_id.toString().includes(studentSearchTerm)
    );

    // Filter course offerings based on the search term
    const filteredCourseOfferings = courseOfferings.filter((course) => {
        const matchesSearchTerm =
            course.course_offering_code.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
            course.course_code.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
            course.course_name.toLowerCase().includes(courseSearchTerm.toLowerCase());

        const matchesArchivedFilter = showArchived || !course.archived;

        return matchesSearchTerm && matchesArchivedFilter;
    });

    const handleArchiveClick = (course) => {
        setSelectedCourse(course);
        setIsModalOpen(true);
    };

    const handleUnarchiveClick = (course) => {
        // Add logic to update the course's archived status here
    }

    const handleConfirmArchive = () => {
        setIsModalOpen(false);
        setSelectedCourse(null);
        // Add logic to update the course's archived status here
    };

    const handleCancelArchive = () => {
        setIsModalOpen(false);
        setSelectedCourse(null);
    };

    return (
        <>
            {/* CSV Upload Modal */}
            {showCsvModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full">
                        <h2 className="text-xl font-bold mb-4">Upload CSV</h2>
                        <p className="mb-4">Would you like to upload a CSV file?</p>
                        <div className="flex justify-end space-x-4">
                            <button
                                onClick={handleSkipCsvUpload}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                No
                            </button>
                            <button
                                onClick={handleCsvUploadNav}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Yes
                            </button>
                        </div>
                    </div>
                </div>
            )}


            <Navbar students={students} />
            {courseOfferings.length > 0 ? (
                <>
                    <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
                        <h1 className="text-3xl font-bold mt-5">Flash Report</h1>
                    </div>
                    <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
                        <FailingGradesReport
                            showFailingCourses={showFailingCourses}
                            setShowFailingCourses={setShowFailingCourses}
                        />

                        <FailingAttendanceReport
                            showAttendanceCourses={showAttendanceCourses}
                            setShowAttendanceCourses={setShowAttendanceCourses}
                        />
                    </div>

                    <hr className="border-t border-gray-300 my-2" />

                    <CourseUpdatesReport courseOfferings={courseOfferings} />

                    <hr className="border-t border-gray-300 my-2" />

                    <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
                        {/* Courses Section */}
                        <CourseList
                            filteredCourseOfferings={filteredCourseOfferings}
                            courseSearchTerm={courseSearchTerm}
                            setCourseSearchTerm={setCourseSearchTerm}
                            showArchived={showArchived}
                            setShowArchived={setShowArchived}
                            handleArchiveClick={handleArchiveClick}
                            handleUnarchiveClick={handleUnarchiveClick}
                        />

                        {/* Sidebar for Students */}
                        <div className="w-1/2 border-l border-gray-300 pl-5">
                            <h2 className="text-xl font-bold mb-4">Students</h2>

                            {/* Search Bar */}
                            <input
                                type="text"
                                placeholder="Search students..."
                                value={studentSearchTerm}
                                onChange={(e) => setStudentSearchTerm(e.target.value)}
                                className="w-full mb-4 p-2 border border-gray-300 rounded"
                            />

                            {filteredStudents.length > 0 ? (
                                <StudentTable students={filteredStudents} />
                            ) : (
                                <p className="text-gray-500">No students found</p>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex items-center justify-center h-screen">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold mb-4">No courses have been uploaded</h1>
                        <Link to="/csv">
                            <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                                Upload CSV
                            </button>
                        </Link>
                    </div>
                </div>
            )}


            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full">
                        <h2 className="text-xl font-bold mb-4">Confirm Archive</h2>
                        <p className="mb-4">
                            Are you sure you want to archive the course{" "}
                            <span className="font-semibold">{selectedCourse.course_name}</span>?
                        </p>
                        <div className="flex justify-end space-x-4">
                            <button
                                onClick={handleCancelArchive}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmArchive}
                                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

