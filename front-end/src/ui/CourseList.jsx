import React from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArchive, faReply } from "@fortawesome/free-solid-svg-icons";

export default function CourseList({
    filteredCourseOfferings,
    courseSearchTerm,
    setCourseSearchTerm,
    showArchived,
    setShowArchived,
    handleArchiveClick,
    handleUnarchiveClick,
}) {
    return (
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
                                <Link
                                    to={`/course/${course.course_offering_code}`}
                                    className="text-blue-500 hover:underline"
                                >
                                    {course.course_offering_code} - {course.course_code}: {course.course_name}
                                </Link>

                                {course.archived === false ? (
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
    );
}