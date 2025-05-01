import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown, faCaretRight } from "@fortawesome/free-solid-svg-icons";

export default function FailingGradesReport({ showFailingCourses, setShowFailingCourses }) {
    return (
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
                    {showFailingCourses ? (
                        <FontAwesomeIcon icon={faCaretDown} />
                    ) : (
                        <FontAwesomeIcon icon={faCaretRight} />
                    )}{" "}
                    Courses with Failing Students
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
    );
}