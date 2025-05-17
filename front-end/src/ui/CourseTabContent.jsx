// src/components/CourseTabContent.jsx (create this new file)
import React from 'react';
import AttendanceTrendChart from '../ui/AttendanceChart';
import AttendancePieChart from '../ui/AttendancePieChart';
import CollapsibleSection from '../ui/CollapsibleSection';
import GradeCategoryChart from '../ui/GradeCategoryChart';
import StudentGradeDisplay from '../ui/studentGradeDisplay';
// Helper for processing grade categories (can be moved to a utils file if not already)
const processGradeItemsByCategory = (enrollment) => {
    return (enrollment.Grade_Item || []).reduce((acc, item) => {
        const categoryName = item.Grade_Category?.category_name || 'Uncategorized';
        if (!acc[categoryName]) {
            acc[categoryName] = [];
        }
        acc[categoryName].push(item);
        return acc;
    }, {});
};

export default function CourseTabContent({ enrollment, highestGrade }) {
    // Use the new useCourseFlagging hook here!
    const { gradeFlagColor, attendanceFlagColor } = useCourseFlagging(enrollment, highestGrade);

    const gradesByCategory = processGradeItemsByCategory(enrollment);

    return (
        <div className="mt-4">
            <h2 className="text-xl font-semibold mb-2">{enrollment.Course_offering?.Course?.course_name}</h2>
            <p>Course Code: {enrollment.Course_offering?.Course?.course_code}</p>
            <p>Offering Code: {enrollment.course_offering_code}</p>
            <p>Date Added: {enrollment.date_added ? new Date(enrollment.date_added).toLocaleDateString() : 'N/A'}</p>
            <p className="font-bold mt-5 text-lg">
                Final Grade:
                <StudentGradeDisplay
                    studentGrade={enrollment.calculated_final_grade}
                    highestGrade={highestGrade}
                    showPercentageComparison={true}
                />
            </p>

            {/* Collapsible Section for Grades */}
            {Object.entries(gradesByCategory).length > 0 ? (
                <CollapsibleSection title="View Grade Breakdown by Category" defaultOpen={false} flagColor={gradeFlagColor}>
                    <div className="mt-4">
                        {Object.entries(gradesByCategory).map(([categoryName, items]) => (
                            <div key={categoryName} className="mb-8 p-4 border rounded-lg shadow-md bg-white">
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
                <CollapsibleSection title="View Attendance Trend" defaultOpen={false} flagColor={attendanceFlagColor}>
                    <div className="mt-6 mb-8 p-4 border rounded-lg shadow-md bg-white">
                        <h3 className="text-lg font-semibold mb-2 text-center">Attendance Trend Chart</h3>
                        <AttendanceTrendChart attendanceItems={enrollment.Attendance_Item} />
                    </div>
                    <div className="mt-6 mb-8 p-4 border rounded-lg shadow-md bg-white">
                        <h3 className="text-lg font-semibold mb-2 text-center">Attendance Distribution</h3>
                        <AttendancePieChart attendanceItems={enrollment.Attendance_Item} />
                    </div>
                </CollapsibleSection>
            ) : (
                <p className="mt-6 text-gray-600">No attendance data available for this course.</p>
            )}
        </div>
    );
}