// front-end/src/routes/Courses.jsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CustomTabs from "../ui/CustomTabs";
import Navbar from "../ui/NavBar";

export default function Courses() {
  /* ------------------------------------------------------------------ */
  const location  = useLocation();
  const navigate  = useNavigate();
  const seed      = location.state?.allCourses ?? [];          // might be empty
  const [courses, setCourses]   = useState(seed);              // enriched later
  const [loading, setLoading]   = useState(!seed.length);
  const [error,   setError]     = useState("");

  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (seed.length) return;                                   // already have data

    const token = sessionStorage.getItem("authToken");
    if (!token) { setError("Login required"); return; }

    // fetch courses + users in parallel, then merge locally
    (async () => {
      try {
        const [cRes, uRes] = await Promise.all([
          fetch("http://localhost:3000/course-offerings", { headers: { Authorization:`Bearer ${token}` } }),
          fetch("http://localhost:3000/users",             { headers: { Authorization:`Bearer ${token}` } })
        ]);

        if (!cRes.ok || !uRes.ok) throw new Error("API request failed");

        const cJson = await cRes.json();
        const uJson = await uRes.json();

        const userMap = new Map(
          uJson.data.map(u => [u.user_id, `${u.first_name} ${u.last_name}`])
        );

        const merged = cJson.data.map(c => ({
          ...c,
          instructor_name: userMap.get(c.user_id) ?? "Unknown"
        }));

        setCourses(merged);
      } catch (e) {
        console.error(e);
        setError("Could not load courses.");
      } finally {
        setLoading(false);
      }
    })();
  }, [seed.length]);

  /* ------------------------------------------------------------------ */
  const archiveToggle = async (offeringCode, currentFlag) => {
    const token = sessionStorage.getItem("authToken");
    try {
      await fetch(
        `http://localhost:3000/course-offerings/${offeringCode}/toggleArchived`,
        { method:"PATCH", headers:{ Authorization:`Bearer ${token}` } }
      );
      setCourses(prev =>
        prev.map(c =>
          c.course_offering_code === offeringCode ? { ...c, archived: !currentFlag } : c
        )
      );
    } catch (e) {
      alert("Archive toggle failed");
    }
  };

  /* ------------------------------------------------------------------ */
  if (loading) return <><Navbar/><div className="p-6">Loading…</div></>;
  if (error)   return <><Navbar/><div className="p-6 text-red-600">{error}</div></>;

  const active   = courses.filter(c => !c.archived);
  const archived = courses.filter(c =>  c.archived);

  const Card = ({ c }) => (
    <div className="p-4 border rounded shadow bg-white">
      <h2 className="font-semibold text-lg">
        <button
          onClick={() => navigate(`/course/${c.course_offering_code}`)}
          className="text-blue-600 hover:underline"
        >
          {c.Course?.course_name ?? c.course_name} ({c.course_code}-{c.course_offering_code})
        </button>
      </h2>

      <p className="text-gray-600">Instructor: {c.instructor_name}</p>
      <p className="text-gray-600 mb-1">
        Date Added: {c.date_added ? new Date(c.date_added).toLocaleDateString() : "N/A"}
      </p>

      <button
        onClick={() => archiveToggle(c.course_offering_code, c.archived)}
        className={`px-4 py-1 mt-2 text-white rounded ${
          c.archived ? "bg-blue-500 hover:bg-blue-600" : "bg-red-500 hover:bg-red-600"
        }`}
      >
        {c.archived ? "Unarchive" : "Archive"}
      </button>
    </div>
  );

  const tabs = [
    {
      label: "Active Courses",
      count: active.length,
      content: (
        <div className="space-y-4 mt-4">
          {active.map(c => <Card key={c.course_offering_code} c={c} />)}
          {!active.length && <p className="text-gray-500">No active courses.</p>}
        </div>
      ),
    },
    {
      label: "Archived Courses",
      count: archived.length,
      content: (
        <div className="space-y-4 mt-4">
          {archived.map(c => <Card key={c.course_offering_code} c={c} />)}
          {!archived.length && <p className="text-gray-500">No archived courses.</p>}
        </div>
      ),
    },
  ];

  /* ------------------------------------------------------------------ */
  return (
    <>
      <Navbar />
      <div className="p-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-4">Courses</h1>
          <CustomTabs tabs={tabs} />
        </div>
      </div>
    </>
  );
}
