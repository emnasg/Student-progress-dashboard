import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown, faCaretRight } from "@fortawesome/free-solid-svg-icons";

export default function FailingAttendanceReport({ showAttendanceCourses, setShowAttendanceCourses }) {
    return (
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
                    {showAttendanceCourses ? (
                        <FontAwesomeIcon icon={faCaretDown} />
                    ) : (
                        <FontAwesomeIcon icon={faCaretRight} />
                    )}{" "}
                    Courses with Failing Students
                </button>
                {showAttendanceCourses && (
                    <ul className="mt-2 list-disc list-inside">
                        <li>Course 1</li>
                        <li>Course 2</li>
                    </ul>
                )}
            </div>
        </div>
    );
}