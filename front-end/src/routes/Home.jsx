import { faArchive } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../ui/NavBar";

export default function Home() {

    const courseOfferings = [
        { course_offering_code: "0001", course_code: "TEST1000", course_name: "Test Course One", is_archived: false },
        { course_offering_code: "0002", course_code: "TEST2000", course_name: "Test Course Two", is_archived: false },
    ]; // Replace with actual course data
    console.log("Course Offerings:", courseOfferings);


    const students = [
        { org_defined_id: "0000001", first_name: "Test", last_name: "One" },
        { org_defined_id: "0000002", first_name: "Test", last_name: "Two" },
        { org_defined_id: "0476765", first_name: "Adrian", last_name: "Demontigny" }
    ]; // Replace with actual student data

    const [courseSearchTerm, setCourseSearchTerm] = useState("");
    const [studentSearchTerm, setStudentSearchTerm] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);

    // Filter students based on the search term
    const filteredStudents = students.filter(
        (student) =>
            student.first_name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
            student.last_name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
            student.org_defined_id.includes(studentSearchTerm)
    );

    // Filter course offerings based on the search term
    const filteredCourseOfferings = courseOfferings.filter(
        (course) =>
            (course.course_offering_code.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
                course.course_code.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
                course.course_name.toLowerCase().includes(courseSearchTerm.toLowerCase())) &&
            !course.is_archived // Check if the course is not archived
    );

    const handleArchiveClick = (course) => {
        setSelectedCourse(course);
        setIsModalOpen(true);
    };

    const handleConfirmArchive = () => {
        console.log(`Archiving course: ${selectedCourse.course_name}`);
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
                        <h1 className="text-3xl font-bold mt-5">Flash report of some sort</h1>
                    </div>
                    <hr className="border-t border-gray-300 my-2" />



                    <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
                        {/* Courses Section */}
                        <div className="flex-grow">
                            <h1 className="text-2xl font-bold mb-4">Courses</h1>

                            {/* Search Bar */}
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={courseSearchTerm}
                                onChange={(e) => setCourseSearchTerm(e.target.value)}
                                className="w-full mb-4 p-2 border border-gray-300 rounded"
                            />

                            {filteredCourseOfferings.length > 0 ? (
                                <ul className="list-disc pl-5">
                                    {filteredCourseOfferings.map((course, index) => (
                                        <React.Fragment key={index}>
                                            <li className="mb-2 flex justify-between items-center">
                                                <span>
                                                    {course.course_offering_code} - {course.course_code}: {course.course_name}
                                                </span>
                                                <FontAwesomeIcon
                                                    icon={faArchive}
                                                    style={{ color: "#c02121" }}
                                                    className="ml-auto cursor-pointer"
                                                    onClick={() => handleArchiveClick(course)}
                                                />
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
                        <div className="w-1/4 border-l border-gray-300 pl-5">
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
                                                <span className="w-32">{student.first_name}</span>
                                                <span className="w-32">{student.last_name}</span>
                                                <span className="w-32">W{student.org_defined_id}</span>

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
                        <Link to="/csv-upload">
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

