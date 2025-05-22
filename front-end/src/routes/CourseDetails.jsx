import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import CourseSummaryCard from "../ui/CourseSummaryCard";
import CustomTabs from "../ui/CustomTabs";
import Navbar from "../ui/NavBar";


//This custom hook encapsulates all data fetching logic for the course details page.
const useCourseData = (courseOfferingCode) => {
    const [course, setCourse] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [highestGradeForCurrentCourse, setHighestGradeForCurrentCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = sessionStorage.getItem("authToken");

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError("");

            if (!token) {
                setError("Unauthorized - login required.");
                setLoading(false);
                return;
            }

            try {
                //Use Promise.all to fetch all data concurrently
                const [courseRes, studRes, highestGradeRes] = await Promise.all([
                    fetch(`http://localhost:3000/course-offerings/${courseOfferingCode}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    fetch(`http://localhost:3000/course-students/course/${courseOfferingCode}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    fetch(`http://localhost:3000/course-students/highestFinalGrade/${courseOfferingCode}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);

                //Handle HTTP errors for core data
                if (!courseRes.ok) {
                    const errorText = await courseRes.text();
                    throw new Error(`Course not found: ${errorText}`);
                }
                if (!studRes.ok) {
                    const errorText = await studRes.text();
                    throw new Error(`Student list not found: ${errorText}`);
                }

                //Handle highest grade fetch gracefully, as it might not always exist or be critical
                let highestGradeJson = null;
                if (highestGradeRes.ok) {
                    highestGradeJson = await highestGradeRes.json();
                } else {
                    // console.warn(`Could not fetch highest grade for ${courseOfferingCode}. Status: ${highestGradeRes.status}`);
                    // const errorText = await highestGradeRes.text();
                    // console.warn(`Highest grade fetch error details: ${errorText}`);
                }

                const courseJson = await courseRes.json();
                const studJson = await studRes.json();

                setCourse(courseJson.data);
                // Ensure studJson.data exists and has a 'data' property
                setEnrollments(studJson.data && studJson.data.data ? studJson.data.data : []);

                //Update the state for the highest grade for the current course
                setHighestGradeForCurrentCourse(highestGradeJson?.data?.highest_calculated_final_grade || null);

            } catch (e) {
                console.error("Failed to fetch course details:", e);
                setError(e.message || "An unexpected error occurred.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [courseOfferingCode, token]); //Re-run effect if courseOfferingCode or token changes

    return { course, enrollments, highestGradeForCurrentCourse, loading, error };
};

//This helper function calculates aggregated points for each grade category and stores unique individual items based on item_name.
const processGradeCategories = (enrollments) => {
    const categoriesMap = new Map();

    enrollments.forEach(enrollment => {
        if (Array.isArray(enrollment.Grade_Item)) {
            enrollment.Grade_Item.forEach(gradeItem => {
                if (gradeItem.Grade_Category) {
                    const categoryId = gradeItem.Grade_Category.category_id;
                    const categoryName = gradeItem.Grade_Category.category_name;

                    if (categoryName) {
                        if (!categoriesMap.has(categoryId)) {
                            categoriesMap.set(categoryId, {
                                category_id: categoryId,
                                category_name: categoryName,
                                category_weight: gradeItem.Grade_Category.category_weight,
                                points: 0,
                                max_points: 0,
                                uniqueGradeItemNames: new Map(), // Use a Map to store unique grade items by item_name
                            });
                        }
                        const categoryEntry = categoriesMap.get(categoryId);
                        categoryEntry.points += gradeItem.points || 0;
                        categoryEntry.max_points += gradeItem.max_points || 0;

                        // Store unique grade items based on item_name
                        // Store the relevant properties needed for AssignmentDetails here
                        // We will use item_name for the URL, and item_id will be available in the fetched data
                        if (!categoryEntry.uniqueGradeItemNames.has(gradeItem.item_name)) {
                            categoryEntry.uniqueGradeItemNames.set(gradeItem.item_name, {
                                item_id: gradeItem.item_id, // Still include item_id, it's part of the data
                                item_name: gradeItem.item_name,
                                max_points: gradeItem.max_points,
                                // If you had description/due_date and they were consistent, you'd add them here too
                                // description: gradeItem.description,
                                // due_date: gradeItem.date_added // Or a specific due_date field if it exists
                            });
                        }
                    }
                }
            });
        }
    });

    // Convert the uniqueGradeItemNames Map back to an array for easier rendering
    const processedCategories = Array.from(categoriesMap.values()).map(category => ({
        ...category,
        gradeItems: Array.from(category.uniqueGradeItemNames.values()),
    }));

    return processedCategories;
};


export default function CourseDetails() {
    const { courseOfferingCode } = useParams();

    //use the custom hook to fetch data
    const { course, enrollments, highestGradeForCurrentCourse, loading, error } = useCourseData(courseOfferingCode);

    //memoize the grade categories processing for performance
    const courseSpecificGradeCategories = useMemo(() =>
        processGradeCategories(enrollments),
        [enrollments]
    );

    //Grade Flagging Logic (I copied from StudentDetails.jsx)
    const determineGradeFlagColor = (studentGrade, highestGrade) => {
        if (highestGrade === null || highestGrade === undefined || highestGrade === 0) {
            return null; //no flag if highestGrade is not available or zero
        }
        if (studentGrade === null || studentGrade === undefined) {
            return null; //no flag if studentGrade is not available
        }

        const percentage = (studentGrade / highestGrade) * 100;

        if (percentage < 60) {
            return '#E57373'; //red
        } else if (percentage >= 60 && percentage <= 75) {
            return '#FFB74D'; //orange
        }
        return null; //no flag
    };

    //Render Loading and Error States
    if (loading) {
        return (
            <>
                <Navbar />
                <div className="flex items-center justify-center h-screen text-lg text-gray-700">
                    Loading course details...
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Navbar />
                <div className="flex items-center justify-center h-screen text-xl text-red-600">
                    Error: {error}
                </div>
            </>
        );
    }

    // If course data is still null after loading, handle this case (e.g., course not found)
    if (!course) {
        return (
            <>
                <Navbar />
                <div className="flex items-center justify-center h-screen text-xl text-gray-700">
                    Course details not available.
                </div>
            </>
        );
    }


    //Prepare Tab Content
    const lowGradeStudents = enrollments.filter(s => {
        const highest = highestGradeForCurrentCourse;
        if (highest === null || highest === undefined || highest === 0 || s.calculated_final_grade === null || s.calculated_final_grade === undefined) {
            return false; //cannot determine low grade if highest grade or student grade is missing
        }
        return (s.calculated_final_grade / highest) * 100 < 60;
    });

    const midGradeStudents = enrollments.filter(s => {
        const highest = highestGradeForCurrentCourse;
        if (highest === null || highest === undefined || highest === 0 || s.calculated_final_grade === null || s.calculated_final_grade === undefined) {
            return false; //cannot determine mid grade if highest grade or student grade is missing
        }
        const percentage = (s.calculated_final_grade / highest) * 100;
        return percentage >= 60 && percentage < 75;
    });


    const summaryTabContent = (
        <CourseSummaryCard
            course={course}
            students={enrollments}
            lowGradeStudents={lowGradeStudents}
            midGradeStudents={midGradeStudents}
        />
    );

    const studentsTabContent = (
        <div className="p-4 bg-white rounded shadow-sm text-gray-800 print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
            <h3 className="text-xl font-semibold mb-4 text-gray-700 print:text-lg print:font-bold print:mb-2">Enrolled Students</h3>
            {enrollments.length > 0 ? (
                <div className="overflow-x-auto print:overflow-visible print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                    <table className="min-w-full divide-y divide-gray-200 print:w-full print:text-xs print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                        <thead className="bg-gray-50 print:table-header-group">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">First Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Name</th>
                                <th className="px-6 py-3 text-left text-xs font-xs font-medium text-gray-500 uppercase tracking-wider">Final Grade</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Flag</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 print:break-inside-avoid">
                            {enrollments.map((enrollment) => {
                                const flagColor = determineGradeFlagColor(enrollment.calculated_final_grade, highestGradeForCurrentCourse);

                                //Calculate and format the grade display
                                const studentGrade = enrollment.calculated_final_grade;
                                const highestGrade = highestGradeForCurrentCourse;
                                let gradeDisplay = "N/A";
                                if (studentGrade !== null && studentGrade !== undefined) {
                                    if (highestGrade !== null && highestGrade !== undefined && highestGrade !== 0) {
                                        const percentage = ((studentGrade / highestGrade) * 100).toFixed(2);
                                        gradeDisplay = `${studentGrade} (${percentage}%)`;
                                    } else {
                                        gradeDisplay = `${studentGrade}`;
                                    }
                                }

                                return (
                                    <tr key={enrollment.enrollment_id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            <Link
                                                to={`/student/${enrollment.Student?.org_defined_id}`} className="text-blue-600 hover:underline">
                                                {enrollment.Student?.org_defined_id || 'N/A'}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            <Link
                                                to={`/student/${enrollment.Student?.org_defined_id}`} className="text-blue-600 hover:underline">
                                                {enrollment.Student?.first_name || 'N/A'}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            <Link
                                                to={`/student/${enrollment.Student?.org_defined_id}`} className="text-blue-600 hover:underline">
                                                {enrollment.Student?.last_name || 'N/A'}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {gradeDisplay}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {flagColor && (
                                                <span
                                                    className="inline-block w-4 h-4 rounded-full"
                                                    style={{ backgroundColor: flagColor }}
                                                    title={
                                                        flagColor === '#E57373'
                                                            ? 'Student is at risk (grade < 60% of highest)'
                                                            : flagColor === '#FFB74D'
                                                                ? 'Student may be at risk (grade 60-75% of highest)'
                                                                : ''
                                                    }
                                                ></span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-gray-600">No students enrolled in this course.</p>
            )}
        </div>
    );

    const gradeCategoryTabs = courseSpecificGradeCategories.map(category => ({
        label: category.category_name,
        content: (
            <div key={category.category_id} className="p-4 bg-white rounded shadow-sm text-gray-800">
                <h3 className="text-xl font-semibold mb-2 text-gray-700">{category.category_name} Overview</h3>
                <p className="mb-1">Category Weight: <span className="font-medium">{category.category_weight}%</span></p>
                <p>Total Points for all students in this category: <span className="font-medium">{category.points}</span> / <span className="font-medium">{category.max_points}</span></p>

                {/* List individual unique grade items */}
                {category.gradeItems && category.gradeItems.length > 0 ? (
                    <div className="mt-4">
                        <h4 className="text-lg font-semibold mb-2">Grade Items:</h4>
                        <ul className="list-disc pl-5">
                            {category.gradeItems.map(item => (
                                // Use item.item_name as key for uniqueness here.
                                // IMPORTANT: Link to AssignmentDetails, passing courseOfferingCode and ENCODED item.item_name.
                                <li key={item.item_name} className="mb-1">
                                    <Link
                                        to={`/course/${courseOfferingCode}/assignment-name/${encodeURIComponent(item.item_name)}`}
                                        className="text-blue-600 hover:underline"
                                    >
                                        <span className="font-medium">{item.item_name}</span>
                                    </Link>
                                    : {item.max_points || 'N/A'} points possible
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <p className="mt-4 text-gray-600 italic">No grade items available for this category.</p>
                )}
            </div>
        ),
    }));

    const tabs = [
        { label: "Summary", content: summaryTabContent },
        { label: "Students", content: studentsTabContent },
        ...gradeCategoryTabs,
    ];

    return (
        <>
            <Navbar />
            <div className="max-w-screen-lg mx-auto p-6 bg-gray-100 min-h-screen">
                <h1 className="text-4xl font-extrabold text-gray-800 mb-6 border-b-2 border-blue-300 pb-2">
                    Course Details for {course.Course.course_name} ({courseOfferingCode})
                </h1>
                <CustomTabs tabs={tabs} />
            </div>
        </>
    );
}