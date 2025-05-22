import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../ui/NavBar'; // Assuming Navbar is in '../ui/NavBar'

export default function AssignmentDetails() {
    const { courseOfferingCode, assignmentName } = useParams();
    const [assignmentDetails, setAssignmentDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = sessionStorage.getItem("authToken");

    console.log("AssignmentDetails component rendered. Initial state of assignmentDetails:", assignmentDetails);
    console.log("URL Params: courseOfferingCode =", courseOfferingCode, "assignmentName =", assignmentName);


    useEffect(() => {
        console.log("useEffect triggered in AssignmentDetails for course:", courseOfferingCode, "assignment:", assignmentName);

        const fetchAssignmentData = async () => {
            setLoading(true);
            setError("");
            console.log("Attempting to fetch assignment data...");

            if (!token) {
                setError("Unauthorized - login required.");
                setLoading(false);
                return;
            }

            if (!courseOfferingCode || !assignmentName) {
                setError("Missing course code or assignment name in URL.");
                setLoading(false);
                return;
            }

            try {
                console.log(`Workspaceing data from /course-students/course/${courseOfferingCode}`);
                const response = await fetch(`http://localhost:3000/course-students/course/${courseOfferingCode}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`Failed to fetch course students data: ${errorText}`);
                }

                const rawData = await response.json(); // Use a different name for the raw response
                console.log("Raw data from /course-students/course endpoint:", rawData);

                // Check the structure of rawData.data
                if (!rawData.data) {
                    console.warn("API response 'data' property is missing or null.");
                    setError("Invalid data structure from API: 'data' property missing.");
                    setLoading(false);
                    return;
                }

                if (!Array.isArray(rawData.data)) {
                    console.warn("API response 'data.data' is not an array. Actual type:", typeof rawData.data);
                    setError("Invalid data structure from API: 'data' is not an array.");
                    setLoading(false);
                    return;
                }


                let representativeAssignmentData = null;
                const decodedAssignmentName = decodeURIComponent(assignmentName);

                // NEW LOGS HERE TO VERIFY IF WE ENTER THE LOOP
                if (rawData.data.length === 0) {
                    console.warn("rawData.data is an empty array. No enrollments to process.");
                } else {
                    console.log(`rawData.data contains ${rawData.data.length} enrollments. Proceeding to loop.`);
                }

                if (rawData.data && Array.isArray(rawData.data)) {
                    for (const enrollment of rawData.data) {
                        console.log("Inside enrollment loop for enrollment_id:", enrollment.enrollment_id); // This will tell us if we enter

                        if (Array.isArray(enrollment.Grade_Item)) {
                            console.log("Enrollment has Grade_Item array. Grade_Item count:", enrollment.Grade_Item.length);
                            
                            // Adding the critical logs here
                            console.log("Searching for decodedAssignmentName:", decodedAssignmentName);

                            representativeAssignmentData = enrollment.Grade_Item.find(
                                (item) => {
                                    console.log("   Comparing item_name:", item.item_name, "with", decodedAssignmentName);
                                    return item.item_name === decodedAssignmentName;
                                }
                            );
                            if (representativeAssignmentData) {
                                console.log("Match found! Representative Assignment Data:", representativeAssignmentData);
                                break;
                            }
                        } else {
                            console.log("Enrollment does NOT have a Grade_Item array or it's not an array.");
                        }
                    }
                }

                if (representativeAssignmentData) {
                    setAssignmentDetails(representativeAssignmentData);
                    console.log("Assignment details successfully set:", representativeAssignmentData);
                } else {
                    setError(`Assignment "${decodedAssignmentName}" details not found in course "${courseOfferingCode}". This might be due to a case mismatch or missing data.`);
                    console.warn(`Assignment "${decodedAssignmentName}" not found in fetched data for course ${courseOfferingCode}.`);
                }

            } catch (e) {
                console.error("Failed to fetch assignment details:", e);
                setError(e.message || "An unexpected error occurred while fetching data.");
            } finally {
                setLoading(false);
                console.log("Loading state set to false after fetch attempt.");
            }
        };

        if (courseOfferingCode && assignmentName && token) {
            fetchAssignmentData();
        } else {
            if (!token) {
                setError("Unauthorized - login required.");
            } else {
                setError("Missing course code or assignment name in URL.");
            }
            setLoading(false);
        }
    }, [courseOfferingCode, assignmentName, token]);

    // ... (rest of your component rendering logic remains the same)
    if (loading) {
        return (
            <>
                <Navbar />
                <div className="flex flex-col items-center justify-center h-screen text-lg text-gray-700">
                    Loading assignment details...
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Navbar />
                <div className="flex flex-col items-center justify-center h-screen text-xl text-red-600">
                    Error: {error}
                </div>
            </>
        );
    }

    if (!assignmentDetails) {
        return (
            <>
                <Navbar />
                <div className="flex flex-col items-center justify-center h-screen text-lg text-gray-700">
                    Assignment details not found for "{decodeURIComponent(assignmentName)}".
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow-md mt-10">
                <h1 className="text-3xl font-bold mb-4 text-gray-800">
                    Assignment: {assignmentDetails.item_name}
                </h1>
                <p className="text-gray-600 mb-2">
                    Course Offering Code: <span className="font-semibold">{courseOfferingCode}</span>
                </p>
                <p className="text-gray-600 mb-4">
                    Internal Item ID (Student-Specific): <span className="font-semibold">{assignmentDetails.item_id}</span>
                </p>
                <div className="border-t pt-4 mt-4">
                    <p className="mt-2">Max Points: <span className="font-medium">{assignmentDetails.max_points || 'N/A'}</span></p>
                    {assignmentDetails.Grade_Category && (
                        <p>Category: <span className="font-medium">{assignmentDetails.Grade_Category.category_name} ({assignmentDetails.Grade_Category.category_weight}%)</span></p>
                    )}
                </div>
                <div className="mt-6 text-center">
                    <Link to={`/course/${courseOfferingCode}`} className="text-blue-500 hover:underline">
                        Back to Course Details
                    </Link>
                </div>
            </div>
        </>
    );
}