import React from "react";

export default function CourseUpdatesReport({ courseOfferings }) {
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const outdatedCourses = courseOfferings.filter(course => {
        return !course.archived && new Date(course.date_added) < twoWeeksAgo;
    });

    return (
        <div className="max-w-screen-lg mx-auto flex p-5 space-x-5">
            <div>
                <p className="text-lg">
                    The following courses have not been updated in the last two weeks:
                </p>
                {outdatedCourses.length > 0 ? (
                    <ul className="mt-2 list-disc list-inside">
                        {outdatedCourses.map((course, index) => {
                            const lastUpdated = new Date(course.date_added);
                            const daysSinceUpdate = Math.floor(
                                (new Date() - lastUpdated) / (1000 * 60 * 60 * 24)
                            );
                            return (
                                <li key={index}>
                                    {course.course_offering_code} - {course.course_code}: {course.course_name} 
                                    (Last updated {daysSinceUpdate} days ago)
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="text-gray-500 mt-2">All courses are up to date.</p>
                )}
            </div>
        </div>
    );
}