// src/routes/CourseDetails.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../ui/NavBar";
import CustomTabs from "../ui/CustomTabs";

export default function CourseDetails() {
  const { courseOfferingCode } = useParams();
  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("authToken");

  useEffect(() => {
    if (!token) {
      setError("Unauthorized – login required.");
      return;
    }

    const fetchData = async () => {
      try {
        const [courseRes, studRes] = await Promise.all([
          fetch(`http://localhost:3000/course-offerings/${courseOfferingCode}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(
            `http://localhost:3000/course-students/course/${courseOfferingCode}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          ),
        ]);

        if (!courseRes.ok) throw new Error("Course not found.");
        if (!studRes.ok) throw new Error("Student list not found.");

        const courseJson = await courseRes.json();
        const studJson = await studRes.json();

        setCourse(courseJson.data);
        setStudents(studJson.data.data); 
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseOfferingCode, token]);

  if (loading)
    return (
      <>
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          Loading…
        </div>
      </>
    );

  if (error)
    return (
      <>
        <Navbar />
        <div className="flex items-center justify-center h-screen text-red-600">
          {error}
        </div>
      </>
    );

  const low  = students.filter(s => s.calculated_final_grade < 60);
  const mid  = students.filter(
    s => s.calculated_final_grade >= 60 && s.calculated_final_grade < 75
  );

  const summaryTab = (
    <div className="space-y-6">
      {course && (
        <div className="bg-gray-100 rounded p-4 w-fit">
          <p>
            <b>Offering Code:</b> {course.course_offering_code}
          </p>
          <p>
            <b>Course Code:</b> {course.course_code}
          </p>
          <p>
            <b>Course Name:</b>{" "}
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
          &lt; 60 %: {low.length}
          &nbsp;&nbsp;
          <span className="inline-block w-3 h-3 bg-orange-500 rounded-full mr-1" />
          60‑75 %: {mid.length}
        </p>
      </div>
    </div>
  );

  const studentsTab = (
    <div className="overflow-x-auto">
      <table className="table-auto w-full text-sm border-collapse">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="px-3 py-2 border">ID</th>
            <th className="px-3 py-2 border">First Name</th>
            <th className="px-3 py-2 border">Last Name</th>
            <th className="px-3 py-2 border">Grade %</th>
          </tr>
        </thead>
        <tbody>
          {students.map(s => (
            <tr
              key={s.enrollment_id}
              className={
                s.calculated_final_grade < 60
                  ? "bg-red-50"
                  : s.calculated_final_grade < 75
                  ? "bg-orange-50"
                  : ""
              }
            >
              <td className="px-3 py-2 border">W{s.org_defined_id}</td>
              <td className="px-3 py-2 border">{s.Student.first_name}</td>
              <td className="px-3 py-2 border">{s.Student.last_name}</td>
              <td
                className={`px-3 py-2 border font-semibold ${
                  s.calculated_final_grade < 60
                    ? "text-red-600"
                    : s.calculated_final_grade < 75
                    ? "text-orange-600"
                    : ""
                }`}
              >
                {s.calculated_final_grade.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const tabs = [
    { label: "Summary", content: summaryTab },
    { label: `Students (${students.length})`, content: studentsTab },
  ];

  return (
    <>
      <Navbar />
      <div className="max-w-screen-lg mx-auto p-6">
        <h1 className="text-3xl font-bold mb-4">Course Details</h1>
        <CustomTabs tabs={tabs} />
      </div>
    </>
  );
}
