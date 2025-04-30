
import React, { useState, useEffect } from "react";
import Navbar from "../ui/NavBar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArchive, faReply, faCaretDown, faCaretRight } from "@fortawesome/free-solid-svg-icons";

import { Link } from "react-router-dom";

export default function Home() {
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

    // Fetch students from the API
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const response = await fetch("http://localhost:5000/students");
                if (!response.ok) {
                    throw new Error("Failed to fetch students");
                }
                const data = await response.json();
                setStudents(data.users); // Access the 'users' array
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
                const response = await fetch("http://localhost:5000/course_offerings");
                if (!response.ok) {
                    throw new Error("Failed to fetch courses");
                }
                const data = await response.json();
                setCourseOfferings([...data.course_offerings, {
                    course_offering_code: "CO123",
                    course_code: "CS101",
                    course_name: "Introduction to Computer Science",
                    is_archived: 1,
                }])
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
    const filteredCourseOfferings = courseOfferings.filter(
        (course) =>
            (course.course_offering_code.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
                course.course_code.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
                course.course_name.toLowerCase().includes(courseSearchTerm.toLowerCase())) &&
            (showArchived || !course.is_archived) // Show archived courses based on dropdown state
    );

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
            <Navbar />
            {courseOfferings.length > 0 ? (
                <>
                    <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
                        <h1 className="text-3xl font-bold mt-5">Flash Report</h1>
                    </div>
                    <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
                        <div>
                            <p className="text-lg">
                                There are <span className="font-bold">NUMBER</span> students with grades that are cause for concern.
                            </p>

                            {/* Collapsible section for Failing Grades */}
                            <div className="max-w-screen-lg mx-auto p-5">
                                <button
                                    className="w-full text-left px-4 py-2 rounded font-semibold bg-cyan-500 text-white"
                                    onClick={() => setShowFailingCourses(!showFailingCourses)}
                                >
                                    {showFailingCourses ? (<FontAwesomeIcon icon={faCaretDown} />) : (<FontAwesomeIcon icon={faCaretRight} />)} Courses with Failing Students
                                </button>
                                {showFailingCourses && (
                                    <ul className="mt-2 list-disc list-inside">
                                        <li>Course 1</li>
                                        <li>Course 2</li>
                                        <li>Course 3</li>
                                    </ul>
                                )}
                            </div>
                        </div>

                        <div className="border-l border-gray-300 pl-5">
                            <p className="text-lg">
                                There are <span className="font-bold">NUMBER</span> courses with students having attendance issues.
                            </p>

                            {/* Collapsible section for Attendance Issues */}
                            <div className="max-w-screen-lg mx-auto p-5">
                                <button
                                    className="w-full text-left px-4 py-2 rounded font-semibold bg-cyan-500 text-white"
                                    onClick={() => setShowAttendanceCourses(!showAttendanceCourses)}
                                >
                                    {showAttendanceCourses ? (<FontAwesomeIcon icon={faCaretDown} />) : (<FontAwesomeIcon icon={faCaretRight} />)} Courses with Failing Students
                                </button>
                                {showAttendanceCourses && (
                                    <ul className="mt-2 list-disc list-inside">
                                        <li>Course 1</li>
                                        <li>Course 2</li>
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>

                    <hr className="border-t border-gray-300 my-2" />

                    <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
                        {/* Courses Section */}
                        <div className="flex-grow">
                            <h1 className="text-2xl font-bold mb-4">Courses</h1>
                            <div className="flex space-x-4 mb-4">
                                {/* Search Bar */}
                                <input
                                    type="text"
                                    placeholder="Search courses..."
                                    value={courseSearchTerm}
                                    onChange={(e) => setCourseSearchTerm(e.target.value)}
                                    className="w-full mb-4 p-2 border border-gray-300 rounded"
                                />

                                {/* Dropdown Menu */}
                                <select
                                    value={showArchived ? "show" : "hide"}
                                    onChange={(e) => setShowArchived(e.target.value === "show")}
                                    className="w-full mb-4 p-2 border border-gray-300 rounded"
                                >
                                    <option value="hide">Hide Archived Courses</option>
                                    <option value="show">Show Archived Courses</option>
                                </select>
                            </div>
                            {filteredCourseOfferings.length > 0 ? (
                                <ul className="list-disc pl-5">
                                    {filteredCourseOfferings.map((course, index) => (
                                        <React.Fragment key={index}>
                                            <li className="mb-2 flex justify-between items-center">
                                                <span>
                                                    {course.course_offering_code} - {course.course_code}: {course.course_name}
                                                </span>

                                                {course.archived === 0 ? (
                                                    <FontAwesomeIcon
                                                        icon={faArchive}
                                                        style={{ color: "#c02121" }}
                                                        className="ml-auto cursor-pointer"
                                                        onClick={() => handleArchiveClick(course)} // Archive action
                                                    />
                                                ) : (
                                                    <FontAwesomeIcon
                                                        icon={faReply}
                                                        style={{ color: "#74C0FC" }}
                                                        className="ml-auto cursor-pointer"
                                                        onClick={() => handleUnarchiveClick(course)} // Unarchive action
                                                    />
                                                )}
                                            </li>

                                            {index < filteredCourseOfferings.length - 1 && (
                                                <hr className="border-t border-gray-300 my-2" />
                                            )}
                                        </React.Fragment>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-500">No courses found</p>
                            )}
                        </div>

                        {/* Sidebar for Students */}
                        <div className="w-9/20 border-l border-gray-300 pl-5">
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
                                <ul className="list-none pl-0">
                                    {filteredStudents.map((student, index) => (
                                        <React.Fragment key={index}>
                                            <li className="mb-2">
                                                <Link
                                                    to={{
                                                        pathname: `/student/${student.org_defined_id}`,
                                                        state: { studentData: student } // Passing the student object as state
                                                    }}
                                                    className="flex items-center hover:underline cursor-pointer"
                                                >
                                                    <span className="mr-2">•</span> {/* Bullet point */}
                                                    <span className="w-2/6">{student.first_name}</span>
                                                    <span className="w-2/6">{student.last_name}</span>
                                                    <span className="w-1/6">W{student.org_defined_id}</span>
                                                </Link>
                                            </li>

                                            {index < filteredStudents.length - 1 && (
                                                <hr className="border-t border-gray-300 my-2" />
                                            )}
                                        </React.Fragment>

                                    ))}
                                </ul>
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

