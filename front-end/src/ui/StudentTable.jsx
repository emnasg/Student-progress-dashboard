import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function StudentTable({ students, nonArchivedCourses = [] }) {
  const [studentSearchTerm, setStudentSearchTerm] = useState("");
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 10;

  // Get all non-archived course offering codes
  const nonArchivedCodes = nonArchivedCourses.map(
    (c) => c.course_offering_code
  );

  console.log("Non-archived course offering codes:", nonArchivedCodes);

  // Only include students enrolled in at least one non-archived course
  const filteredByCourse = students.filter((student) =>
    student.enrollment_ids.some((enrollment) =>
      nonArchivedCodes.includes(enrollment.course_offering_code)
    )
  );

  // Apply search filter to this reduced list
  const filteredStudents = filteredByCourse.filter(
    (student) =>
      student.first_name
        .toLowerCase()
        .includes(studentSearchTerm.toLowerCase()) ||
      student.last_name
        .toLowerCase()
        .includes(studentSearchTerm.toLowerCase()) ||
      student.org_defined_id.toString().includes(studentSearchTerm)
  );

  const maxGrade = Math.max(
    ...students.flatMap((student) =>
      student.enrollment_ids.map(
        (enrollment) => enrollment.calculated_final_grade
      )
    )
  );

  const maxAvgGrade = Math.max(
    ...students.map((student) => {
      const grades = student.enrollment_ids.map(
        (enrollment) => enrollment.calculated_final_grade
      );
      return grades.length > 0
        ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length
        : 0;
    })
  );

  console.log("Max Grade:", maxAvgGrade);

  const studentsWithGrades = filteredStudents.map((student) => {
    const grades = student.enrollment_ids.map(
      (enrollment) => enrollment.calculated_final_grade
    );
    const avg_grade =
      grades.length > 0
        ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length
        : 0;

    const lowest_grade =
      grades.length > 0 ? Math.min(...grades).toFixed(2) : "0.00";

    const avg_grade_percentage =
      maxAvgGrade > 0
        ? Math.min((avg_grade / maxAvgGrade) * 100, 100).toFixed(2)
        : "0.00";

    console.log("student", student);
    console.log(maxAvgGrade, avg_grade_percentage);

    const lowest_grade_percentage =
      maxGrade > 0
        ? Math.min((lowest_grade / maxGrade) * 100, 100).toFixed(2)
        : "0.00";

    return {
      ...student,
      avg_grade,
      lowest_grade,
      avg_grade_percentage,
      lowest_grade_percentage,
    };
  });

  const [sortConfig, setSortConfig] = useState({
    key: "lowest_grade",
    direction: "asc",
  });

  const getGradeColor = (grade, maxGrade) => {
    if (grade < maxGrade * 0.4) return "text-red-500";
    if (grade < maxGrade * 0.6) return "text-yellow-500";
    return "";
  };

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
      direction:
        prevConfig.key === key && prevConfig.direction === "asc"
          ? "desc"
          : "asc",
    }));
  };

  const handleViewNotes = (student) => {
      navigate(`/student/${student.org_defined_id}?tab=Notes`, {
      state: { studentData: student },
    });
  };

  // Pagination logic
  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = sortedStudents.slice(
    indexOfFirstStudent,
    indexOfLastStudent
  );

  const totalPages = Math.ceil(sortedStudents.length / studentsPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prevPage) => prevPage + 1);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage((prevPage) => prevPage - 1);
  };

  return (
    <div className="w-full">
      <input
        type="text"
        placeholder="Search students..."
        value={studentSearchTerm}
        onChange={(e) => setStudentSearchTerm(e.target.value)}
        className="w-full mb-4 p-2 border border-gray-300 rounded"
      />

      <div className="overflow-x-auto">
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th
                className="px-2 py-2 cursor-pointer"
                onClick={() => handleSort("org_defined_id")}
              >
                ID{" "}
                {sortConfig.key === "org_defined_id" &&
                  (sortConfig.direction === "asc" ? "▲" : "▼")}
              </th>
              <th
                className="px-2 py-2 cursor-pointer"
                onClick={() => handleSort("first_name")}
              >
                First Name{" "}
                {sortConfig.key === "first_name" &&
                  (sortConfig.direction === "asc" ? "▲" : "▼")}
              </th>
              <th
                className="px-2 py-2 cursor-pointer"
                onClick={() => handleSort("last_name")}
              >
                Last Name{" "}
                {sortConfig.key === "last_name" &&
                  (sortConfig.direction === "asc" ? "▲" : "▼")}
              </th>
              <th
                className="px-2 py-2 cursor-pointer text-center"
                onClick={() => handleSort("avg_grade")}
              >
                Avg Grade{" "}
                {sortConfig.key === "avg_grade" &&
                  (sortConfig.direction === "asc" ? "▲" : "▼")}
              </th>
              <th
                className="px-2 py-2 cursor-pointer text-center"
                onClick={() => handleSort("lowest_grade")}
              >
                Lowest Grade{" "}
                {sortConfig.key === "lowest_grade" &&
                  (sortConfig.direction === "asc" ? "▲" : "▼")}
              </th>
              <th className="px-2 py-2">Notes</th>
            </tr>
          </thead>
          <tbody>
            {currentStudents.map((student) => (
              <tr
                key={student.org_defined_id}
                className="border-t border-gray-300"
              >
                <td className="px-2 py-2">
                  <Link
                    to={`/student/${student.org_defined_id}`}
                    state={{ studentData: student }}
                    className="hover:underline text-blue-600"
                  >
                    {student.org_defined_id}
                  </Link>
                </td>
                <td className="px-2 py-2">
                  <Link
                    to={`/student/${student.org_defined_id}`}
                    state={{ studentData: student }}
                    className="hover:underline text-blue-600"
                  >
                    {student.first_name}
                  </Link>
                </td>
                <td className="px-2 py-2">
                  <Link
                    to={`/student/${student.org_defined_id}`}
                    state={{ studentData: student }}
                    className="hover:underline text-blue-600"
                  >
                    {student.last_name}
                  </Link>
                </td>
                <td className="px-2 py-2 text-center font-semibold">
                  {student.avg_grade_percentage}%
                </td>
                <td
                  className={`px-2 py-2 text-center font-semibold ${getGradeColor(
                    student.lowest_grade,
                    maxGrade
                  )}`}
                >
                  {student.lowest_grade_percentage}%
                </td>
                <td className="px-2 py-2">
                  <button
                    onClick={() => handleViewNotes(student)}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    View Notes
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center mt-4">
        <button
          onClick={handlePreviousPage}
          disabled={currentPage === 1}
          className={`px-4 py-2 border rounded ${
            currentPage === 1
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-blue-500 text-white"
          }`}
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
          className={`px-4 py-2 border rounded ${
            currentPage === totalPages
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-blue-500 text-white"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
