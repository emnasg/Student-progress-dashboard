import React from 'react';

const CourseSummaryCard = ({ course, students, lowGradeStudents, midGradeStudents }) => {
    return (
        <div className="space-y-6">
            {course && (
                <div className="bg-gray-100 rounded p-4 w-fit">
                    <p>
                        <b>Offering Code:</b> {course.course_offering_code}
                    </p>
                    <p>
                        <b>Course Code:</b> {course.course_code}
                    </p>
                    <p>
                        <b>Course Name:</b>{" "}
                        {course.Course?.course_name || "N/A"}
                    </p>
                    <p>
                        <b>Archived:</b> {course.archived ? "Yes" : "No"}
                    </p>
                </div>
            )}

            <div className="leading-7">
                <p>
                    Total students: <b>{students.length}</b>
                </p>
                <p>
                    <span className="inline-block w-3 h-3 bg-red-600 rounded-full mr-1" />
                    &lt; Number of student below 60%: {lowGradeStudents.length}
                    &nbsp;&nbsp;
                    <br/>
                    <span className="inline-block w-3 h-3 bg-orange-500 rounded-full mr-1" />
                    Number of student between 60-75 %: {midGradeStudents.length}
                </p>
            </div>
        </div>
    );
};

export default CourseSummaryCard;