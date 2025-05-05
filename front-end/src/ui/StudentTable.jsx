import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function StudentTable({ students }) {
    // Mock 2D array of grades
    const gradesMatrix = [
        [100, 100, 100, 100, 80],
        [88, 78, 68, 58, 48, 70],
        [76, 66, 56, 60, 80, 80],
        [80, 80, 88, 79, 77, 50],
        [70, 70, 70, 70, 70, 70],
        [63, 53, 43, 33, 23, 13],
        [42, 32, 22, 12, 2, 92],
        [31, 21, 11, 1, 91, 81],
        [20, 10, 100, 90, 80, 70],
        [10, 0, 100, 88, 76, 65],
    ];

    // Map mock data to the students array
    const studentsWithGrades = students.map((student, index) => {
        const studentGrades = gradesMatrix[index % gradesMatrix.length]; // Cycle through rows
        return {
            ...student,
            avg_grade: Math.round(studentGrades.reduce((sum, grade) => sum + grade, 0) / studentGrades.length), // Average grade
            lowest_grade: Math.min(...studentGrades), // Lowest grade
        };
    });

    const [sortConfig, setSortConfig] = useState({ key: "lowest_grade", direction: "asc" });

    const sortedStudents = [...studentsWithGrades].sort((a, b) => {
        if (!sortConfig.key) return 0;
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
    });

    const handleSort = (key) => {
        setSortConfig((prevConfig) => ({
            key,
            direction: prevConfig.key === key && prevConfig.direction === "asc" ? "desc" : "asc",
        }));
    };

    const maxAvgGrade = Math.max(...studentsWithGrades.map(student => student.avg_grade)); // Highest average grade
    const maxGrade = Math.max(...gradesMatrix.flat()); // Maximum grade across all grades

    const getGradeColor = (grade, maxGrade) => {
        if (grade < maxGrade * 0.4) return "text-red-500"; // Less than 40% of max
        if (grade < maxGrade * 0.6) return "text-yellow-500"; // Less than 60% of max
        return ""; // Default color
    };

    return (
        <div className="overflow-x-auto">
            <table className="table-auto w-full border-collapse border border-gray-300">
                <thead>
                    <tr className="bg-gray-100">
                        <th
                            className="px-2 py-2 cursor-pointer"
                            onClick={() => handleSort("org_defined_id")}
                        >
                            ID {sortConfig.key === "org_defined_id" && (sortConfig.direction === "asc" ? "▲" : "▼")}
                        </th>
                        <th
                            className="px-2 py-2 cursor-pointer"
                            onClick={() => handleSort("first_name")}
                        >
                            First Name {sortConfig.key === "first_name" && (sortConfig.direction === "asc" ? "▲" : "▼")}
                        </th>
                        <th
                            className="px-2 py-2 cursor-pointer"
                            onClick={() => handleSort("last_name")}
                        >
                            Last Name {sortConfig.key === "last_name" && (sortConfig.direction === "asc" ? "▲" : "▼")}
                        </th>
                        <th
                            className="px-2 py-2 cursor-pointer text-center"
                            onClick={() => handleSort("avg_grade")}
                        >
                            Avg Grade {sortConfig.key === "avg_grade" && (sortConfig.direction === "asc" ? "▲" : "▼")}
                        </th>
                        <th
                            className="px-2 py-2 cursor-pointer text-center"
                            onClick={() => handleSort("lowest_grade")}
                        >
                            Lowest Grade {sortConfig.key === "lowest_grade" && (sortConfig.direction === "asc" ? "▲" : "▼")}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {sortedStudents.map((student) => (
                        <tr key={student.org_defined_id} className="border-t border-gray-300">
                            <td className="px-4 py-2">
                                <Link
                                    to={`/student/${student.org_defined_id}`}
                                    state={{ studentData: student }}
                                    className="hover:underline text-blue-600"
                                >
                                    W{student.org_defined_id}
                                </Link>
                            </td>
                            <td className="px-4 py-2">
                                <Link
                                    to={`/student/${student.org_defined_id}`}
                                    state={{ studentData: student }}
                                    className="hover:underline text-blue-600"
                                >
                                    {student.first_name}
                                </Link>
                            </td>
                            <td className="px-4 py-2">
                                <Link
                                    to={`/student/${student.org_defined_id}`}
                                    state={{ studentData: student }}
                                    className="hover:underline text-blue-600"
                                >
                                    {student.last_name}
                                </Link>
                            </td>
                            <td className={`px-4 py-2 text-center ${getGradeColor(student.avg_grade, maxAvgGrade)}`}>
                                <b>{student.avg_grade}</b>
                            </td>
                            <td className={`px-4 py-2 text-center ${getGradeColor(student.lowest_grade, maxGrade)}`}>
                                <b>{student.lowest_grade}</b>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}