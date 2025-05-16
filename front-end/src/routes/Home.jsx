import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

import CourseList from "../ui/CourseList";
import CourseUpdatesReport from "../ui/CourseUpdatesReport";
import FailingAttendanceReport from "../ui/FailingAttendanceReport";
import FailingGradesReport from "../ui/FailingGradesReport";
import Navbar from "../ui/NavBar";
import StudentTable from "../ui/StudentTable";

const GRID_ITEM_TYPE = "GRID_ITEM";

function GridItem({ id, children, moveItem }) {
  const [, ref] = useDrag({
    type: GRID_ITEM_TYPE,
    item: { id },
  });

  const [, drop] = useDrop({
    accept: GRID_ITEM_TYPE,
    hover: (draggedItem) => {
      if (draggedItem.id !== id) {
        moveItem(draggedItem.id, id);
      }
    },
  });

  return (
    <div ref={(node) => ref(drop(node))} className="grid-item">
      {children}
    </div>
  );
}

export default function Home() {
  const [students, setStudents] = useState([]);
  const [courseOfferings, setCourseOfferings] = useState([]);
  const [filteredCourseOfferings, setFilteredCourseOfferings] = useState([]);
  const [showFailingCourses, setShowFailingCourses] = useState(false);
  const [showAttendanceCourses, setShowAttendanceCourses] = useState(false);

  const [gridItems, setGridItems] = useState([]);

  const navigate = useNavigate();
  const location = useLocation();

  // Show SweetAlert2 if navigated from the login page
  useEffect(() => {
    const alertShown = sessionStorage.getItem("alertShown");

    if (location.state?.fromLogin && !alertShown) {
      Swal.fire({
        title: "Upload CSVs?",
        text: "Would you like to upload one or more CSV files?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, upload CSVs",
        cancelButtonText: "No, stay here",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/csv"); // Redirect to the CSV page
        }
      });

      // Set a flag in sessionStorage to indicate the alert has been shown
      sessionStorage.setItem("alertShown", "true");
    }
  }, [location, navigate]);

  // Fetch students from the API
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = sessionStorage.getItem("authToken");

        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await fetch("http://localhost:3000/students", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch students");
        }

        const data = await response.json();
        setStudents(data.data);
      } catch (error) {
        console.error("Error fetching students:", error);
      }
    };

    fetchStudents();
  }, []);

  // Fetch course offerings from the API
  useEffect(() => {
    const fetchCoursesWithNames = async () => {
      try {
        const token = sessionStorage.getItem("authToken");
        const userId = sessionStorage.getItem("user_id");

        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await fetch("http://localhost:3000/course-offerings", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch course offerings");
        }

        const data = await response.json();
        setCourseOfferings(data.data);
        const filteredCourseOfferings = data.data.filter(
          (course) => course.user_id == userId && !course.archived
        );

        setFilteredCourseOfferings(filteredCourseOfferings);
      } catch (error) {
        console.error("Error fetching courses with names:", error);
      }
    };

    fetchCoursesWithNames();
  }, []);

  // Update grid items whenever students or course offerings change
  useEffect(() => {
    setGridItems(() => {
      const defaultItems = [
        {
          id: "failingGrades",
          visible: true,
          component: (
            <FailingGradesReport
              students={students}
              courseOfferings={filteredCourseOfferings}
              showFailingCourses={showFailingCourses}
              setShowFailingCourses={setShowFailingCourses}
            />
          ),
        },
        {
          id: "failingAttendance",
          visible: true,
          component: (
            <FailingAttendanceReport
              students={students}
              courseOfferings={courseOfferings}
              showAttendanceCourses={showAttendanceCourses}
              setShowAttendanceCourses={setShowAttendanceCourses}
            />
          ),
        },
        {
          id: "courseUpdates",
          visible: true,
          component: <CourseUpdatesReport courseOfferings={courseOfferings} />,
        },
        {
          id: "courseList",
          visible: true,
          component: (
            <CourseList
              courseOfferings={courseOfferings}
              setCourseOfferings={setCourseOfferings}
            />
          ),
        },
        {
          id: "studentTable",
          visible: true,
          component: <StudentTable students={students} />,
        },
      ];

      // Retrieve saved order from localStorage
      const savedOrder = localStorage.getItem("gridItemsOrder");
      if (savedOrder) {
        const orderedIds = JSON.parse(savedOrder);
        return orderedIds
          .map((id) => defaultItems.find((item) => item.id === id))
          .filter(Boolean); // Ensure no undefined items
      }

      return defaultItems;
    });
  }, [students, courseOfferings, showFailingCourses, showAttendanceCourses]);

  const toggleComponentVisibility = (id) => {
    setGridItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id ? { ...item, visible: !item.visible } : item
      )
    );
  };

  const moveItem = (draggedId, targetId) => {
    const draggedIndex = gridItems.findIndex((item) => item.id === draggedId);
    const targetIndex = gridItems.findIndex((item) => item.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const updatedItems = [...gridItems];
    const [draggedItem] = updatedItems.splice(draggedIndex, 1);
    updatedItems.splice(targetIndex, 0, draggedItem);

    setGridItems(updatedItems);
  };

  return (
  <DndProvider backend={HTML5Backend}>
    <Navbar
      students={students}
      courses={courseOfferings}
      gridItems={gridItems}
      toggleComponentVisibility={toggleComponentVisibility}
    />

    {/* Show button if no courses are fetched */}
    {courseOfferings.length === 0 && (
      <div style={{ textAlign: "center", margin: "2rem" }}>
        <button
          onClick={() => navigate("/csv")}
          style={{
            padding: "1rem 2rem",
            fontSize: "1.1rem",
            background: "#1976d2",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          No courses found. Upload CSVs
        </button>
      </div>
    )}

    <div className="grid-container">
      {gridItems.map((item) => {
        const savedVisibility = localStorage.getItem("gridItemsVisibility");
        const parsedVisibility = savedVisibility
          ? JSON.parse(savedVisibility)
          : {};
        const isVisible = parsedVisibility[item.id] ?? true;

        return (
          isVisible && (
            <GridItem key={item.id} id={item.id} moveItem={moveItem}>
              {item.component}
            </GridItem>
          )
        );
      })}
    </div>
  </DndProvider>
);
}