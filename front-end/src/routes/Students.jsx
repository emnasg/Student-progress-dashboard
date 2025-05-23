import React, { useEffect, useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from "../ui/NavBar";
import { Link } from "react-router-dom";
import RichTextEditorTipTap from "../ui/RichTextEditorTipTap";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Swal from 'sweetalert2';
import sanitizeHtml from 'sanitize-html';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare, faTrash, faPlus } from '@fortawesome/free-solid-svg-icons';


export default function Students() {
  const location = useLocation();

  // State for search term, pagination
  const [studentSearchTerm, setStudentSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 12;

  const [allStudents, setStudents] = useState([]);
  const [allCourses, setCourseOfferings] = useState([]);
  const [studentCourses, setStudentCourses] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [selectStudentNotes, setSelectStudentNotes] = useState([]);
  const [selectedStudentName, setSelectedStudentName] = useState("");
  const [allStudentNotes, setAllStudentNotes] = useState([]);

  // State for form mode
  const [isAddingNewNote, setIsAddingNewNote] = useState(false);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [currentEditingNoteId, setCurrentEditingNoteId] = useState(null);

  // form field states - may need to add attachment data state here
  const [formText, setFormText] = useState("<p>Write your note here...</p>");
  const [formCourse, setFormCourse] = useState("");
  const [formPrivate, setFormPrivate] = useState(false);

  // States for course filtering
  const [selectedCourse, setSelectedCourse] = useState("");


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

        const sortedStudentsData = data.data.sort((a, b) => {
          const lastA = a.last_name.toLowerCase();
          const lastB = b.last_name.toLowerCase();
          return lastA.localeCompare(lastB);
        });

        setStudents(sortedStudentsData);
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
        const filteredCourseOfferings = data.data.filter(
          (course) => course.user_id == userId && !course.archived
        );

        setCourseOfferings(filteredCourseOfferings);
      } catch (error) {
        console.error("Error fetching courses with names:", error);
      }
    };

    fetchCoursesWithNames();
  }, []);

  // Filter students based on the search term
  const filteredStudents = allStudents.filter((student) => {
    const matchesSearchTerm =
      student.first_name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      student.last_name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      student.org_defined_id.toString().includes(studentSearchTerm);

    const enrolledInNonArchivedCourse = student.enrollment_ids.some((enrollment) =>
      allCourses.some(
        (course) =>
          course.course_offering_code === enrollment.course_offering_code &&
          !course.archived
      )
    );

    const matchesCourse =
      !selectedCourse || // If no course is selected, include all students
      student.enrollment_ids.some(
        (enrollment) => enrollment.course_offering_code === selectedCourse
      );

    return matchesSearchTerm && matchesCourse && enrolledInNonArchivedCourse;
  });

  // sorting logic start
  const [sortConfig, setSortConfig] = useState({
    key: "lowest_grade",
    direction: "asc",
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

  const sortedStudents = [...filteredStudents]
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    })

  // sorting logic end

  // Pagination logic start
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
  // pagination end

  useEffect(() => {
    const fetchStudentNotes = async () => {
      try {
        const token = sessionStorage.getItem("authToken");
        const currentUserId = Number(sessionStorage.getItem("user_id"));

        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await fetch("http://localhost:3000/student-notes", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch student notes");
        }

        const data = await response.json();
        const notes = data.data
          .filter(note => note.user_id === currentUserId)
        setAllStudentNotes(notes);

      } catch (error) {
        console.error("Error fetching student notes:", error);
      }
    };

    fetchStudentNotes();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {

      const notes = allStudentNotes
        .filter(note => note.student_id === selectedStudentId)
        .sort((a, b) => new Date(b.date_modified) - new Date(a.date_modified));

      setSelectStudentNotes(notes);

      const student = allStudents.find(s => s.org_defined_id === selectedStudentId);
      const courseCodes = student.enrollment_ids.map(e => e.course_offering_code);

      const studentCourses = allCourses.filter(course =>
        courseCodes.includes(course.course_offering_code)
      );

      setStudentCourses(studentCourses);

    } else {
      setSelectStudentNotes([]); // Clear notes if no student is selected
    }
  }, [selectedStudentId, allStudentNotes]);

  // Calculate note counts for each student using useMemo
  const studentNoteCounts = useMemo(() => {
    const counts = new Map(); // Use a Map for efficient lookups

    // Iterate through all notes
    allStudentNotes.forEach(note => {
      const studentId = note.student_id; // Get the student ID from the note
      if (studentId) {
        // Increment the count for this student ID
        counts.set(studentId, (counts.get(studentId) || 0) + 1);
      }
    });

    return counts; // Return the map of studentId -> count
  }, [allStudentNotes]); // Recalculate only when allStudentNotes changes

  const clearFormFields = () => {
    setFormText("");
    setFormCourse("");
    setFormPrivate(false);
  };

  const handleSelectStudent = (studentId, firstName, lastName) => {
    setSelectedStudentId(studentId);
    setSelectedStudentName(`${firstName} ${lastName}`);
    setIsAddingNewNote(false);
    setIsEditingNote(false);
    setCurrentEditingNoteId(null);
    clearFormFields();
  };

  const handleShowNewNoteForm = () => {
    clearFormFields();
    setIsAddingNewNote(true);
    setIsEditingNote(false);
    setCurrentEditingNoteId(null);
  };

  const handleShowEditNoteForm = (noteToEdit) => {
    setIsEditingNote(true);
    setIsAddingNewNote(false);
    setCurrentEditingNoteId(noteToEdit.note_id);
    setFormText(noteToEdit.text);
    setFormCourse(noteToEdit.course_offering_code);
    setFormPrivate(noteToEdit.private);
  };

  const handleCancelForm = () => {
    setIsAddingNewNote(false);
    setIsEditingNote(false);
    setCurrentEditingNoteId(null);
    clearFormFields();
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (!formText.trim() || formText === "<p></p>") {
      Swal.fire({
        title: '',
        text: "Student note cannot be empty.",
        icon: 'warning',
      });
      return;
    }

    const now = new Date().toISOString();
    const currentUserId = Number(sessionStorage.getItem("user_id"));

    const cleanEditorText = sanitizeHtml(formText, {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'span']),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        img: ['src'],
        span: ['style'],
      },
      allowedStyles: {
        span: {
          // hex colors
          color: [/^#[0-9A-Fa-f]{3,6}$/,
            // rgb(...) colors
            /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/,
            // rgba(...) colors
            /^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)$/],
        },
      },
      allowedSchemes: ['data'], // data URI for base64 images
    });

    if (isAddingNewNote) {

      const newNote = {
        text: cleanEditorText,
        date_added: now,
        date_modified: now,
        user_id: currentUserId,
        student_id: selectedStudentId,
        course_offering_code: formCourse?.trim() ? formCourse.trim() : null,
        attachments: null,
        private: formPrivate,
      };
      submitNote(newNote);

    } else if (isEditingNote && currentEditingNoteId) {

      const updatedNote = {
        text: cleanEditorText,
        course_offering_code: formCourse,
        private: formPrivate,
        date_modified: new Date().toISOString(),
      };

      updateNote(currentEditingNoteId, updatedNote);
    }
    handleCancelForm(); //reset form state and hide form
  };

  const submitNote = async (noteData) => {
    try {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch('http://localhost:3000/student-notes', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(noteData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      const newNote = await response.json();

      setSelectStudentNotes(prevNotes => [...prevNotes, newNote.data]);
      setAllStudentNotes(prevNotes => [...prevNotes, newNote.data]);

      // Show success message
      toast.success(isEditingNote ? 'Note updated successfully!' : 'Note saved successfully!', {
        position: 'top-right',
        autoClose: 1250
      });

    } catch (err) {

      toast.error('Failed to save note. Please try again.', {
        position: 'top-right',
        autoClose: 1250
      });

      console.error('Student note post failed:', err.message);
    }
  };

  const updateNote = async (noteId, updatedFields) => {
    try {
      const token = sessionStorage.getItem("authToken");
      if (!token) throw new Error("No authentication token found");

      const response = await fetch(`http://localhost:3000/student-notes/${noteId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedFields),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      const updatedNote = await response.json();

      // Update local state
      setAllStudentNotes(prevNotes =>
        prevNotes.map(note =>
          note.note_id === updatedNote.data.note_id ? updatedNote.data : note
        )
      );

      setSelectStudentNotes(prevNotes =>
        prevNotes.map(note =>
          note.note_id === updatedNote.data.note_id ? updatedNote.data : note
        )
      );

      // Show success message
      toast.success(isEditingNote ? 'Note updated successfully!' : 'Note saved successfully!', {
        position: 'top-right',
        autoClose: 1250
      });

    } catch (err) {

      toast.error('Failed to save note. Please try again.', {
        position: 'top-right',
        autoClose: 1250
      });

      console.error('Update failed:', err.message);
    }
  };

  const handleDeleteNote = async (noteIdToDelete) => {

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This cannot be undone!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const token = sessionStorage.getItem("authToken");
      if (!token) throw new Error("No authentication token found");

      const response = await fetch(`http://localhost:3000/student-notes/${noteIdToDelete}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Delete failed: ${response.status} - ${errorText}`);
      }

      // Update local state on success
      setAllStudentNotes(prevNotes =>
        prevNotes.filter(note => note.note_id !== noteIdToDelete)
      );

      // Reset form if the deleted note was being edited
      if (isEditingNote && currentEditingNoteId === noteIdToDelete) {
        handleCancelForm();
      }

      toast.success('Note deleted successfully!', {
        position: 'top-right',
        autoClose: 1250
      });

    } catch (error) {

      toast.error('Failed to delete note. Please try again.', {
        position: 'top-right',
        autoClose: 1250
      });

      console.error("Error deleting note:", error.message);
    }
  };

  const getCourseDisplayName = (courseOfferingCode) => {
    if (!courseOfferingCode) return "General comment";

    const course = allCourses.find(
      (c) => c.course_offering_code === courseOfferingCode
    );

    if (!course) return courseOfferingCode; // fallback

    return `${course.Course.course_name} – ${course.course_code} – ${course.course_offering_code}`;
  };

  const formActive = isAddingNewNote || isEditingNote;

  return (
    <>
      <Navbar />

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">All Students</h1>

        {/* Main Flex Container */}
        <div className="flex flex-col md:flex-row gap-6">

          {/* Left Column – Students Table */}
          <div className="flex-1 notes-table">

            {/* Search Bar */}
            <div className="flex items-center gap-4 mb-4">
              {/* Search Bar */}
              <input
                type="text"
                placeholder="Search students..."
                value={studentSearchTerm}
                onChange={(e) => setStudentSearchTerm(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded"
              />

              {/* Course Dropdown */}
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="p-2 border border-gray-300 rounded"
              >
                <option value="">All Courses</option>
                {allCourses
                  .filter((course) => !course.archived) // Filter out archived courses
                  .map((course) => (
                    <option key={course.course_offering_code} value={course.course_offering_code}>
                      {course.course_offering_code} - {course.Course.course_name}: {course.course_code}
                    </option>
                  ))}
              </select>
            </div>

            <div className="overflow-x-auto print:overflow-visible print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
              <table className="w-full border border-gray-300 border-collapse print:w-full print:text-xs print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                <thead className="print:table-header-group">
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
                    >
                      No. of Notes
                    </th>
                    <th
                      className="px-2 py-2 cursor-pointer text-center"
                    >
                      View
                    </th>
                  </tr>
                </thead>
                <tbody className="print:break-inside-avoid">

                  {currentStudents.map((student) => {

                    // Get the note count for the current student
                    const noteCount = studentNoteCounts.get(student.org_defined_id) || 0;

                    return (
                      <tr
                        key={student.org_defined_id}
                        className={`mb-2 p-2 rounded shadow-sm transition-colors
                      ${selectedStudentId === student.org_defined_id ? 'bg-green-50 border border-green-400' : 'hover:bg-gray-50'}`}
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
                        <td className={`px-2 py-2 text-center`}>
                          {noteCount}
                          {/* {noteCount === 1 ? 'Note' : 'Notes'} */}
                        </td>
                        <td
                          className={`px-2 py-2 text-center`}>
                          <button
                            onClick={() => handleSelectStudent(student.org_defined_id, student.first_name, student.last_name)}

                            className={`ml-2 w-[90px] px-3 py-1 text-white rounded text-sm transition-colors
                          ${noteCount === 0
                                ? 'bg-gray-400'
                                : selectedStudentId === student.org_defined_id
                                  ? 'bg-green-600 hover:bg-green-700'
                                  : 'bg-blue-500 hover:bg-blue-600'
                              }`}
                          >
                            {selectedStudentId === student.org_defined_id ? 'Selected' : 'Notes'}
                          </button>
                        </td>
                      </tr>
                    )
                  }
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className={`px-4 py-2 border rounded ${currentPage === 1 ? "bg-gray-300 cursor-not-allowed" : "bg-blue-500 text-white"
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
                className={`px-4 py-2 border rounded ${currentPage === totalPages ? "bg-gray-300 cursor-not-allowed" : "bg-blue-500 text-white"
                  }`}
              >
                Next
              </button>
            </div>


          </div>
          {/* students table added end */}

          {/* Notes/Form Section (Right Column) */}
          <div className="flex-1 notes-table print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
            {selectedStudentId ? (
              <div className="p-4 min-h-[200px] print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                {/* Print-only header for notes section */}
                <h2 className="hidden print:block print:font-bold print:text-lg print:mb-2">
                  {isAddingNewNote ? `New Note for:  W${selectedStudentId} - ${selectedStudentName}`
                    : isEditingNote ? `Edit Note for:  W${selectedStudentId} - ${selectedStudentName}`
                      : `Notes for:  ${selectedStudentId} - ${selectedStudentName}`}
                </h2>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">
                    {isAddingNewNote ? `New Note for:  W${selectedStudentId} - ${selectedStudentName}`
                      : isEditingNote ? `Edit Note for:  W${selectedStudentId} - ${selectedStudentName}`
                        : `Notes for:  ${selectedStudentId} - ${selectedStudentName}`}
                  </h2>
                  {!formActive && (
                    <button
                      onClick={handleShowNewNoteForm}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-m flex items-center gap-2"
                    >
                      <FontAwesomeIcon icon={faPlus} />
                      New Note
                    </button>
                  )}
                </div>

                {formActive ? (
                  // New/Edit Note Form
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                      <RichTextEditorTipTap value={formText} onChange={setFormText} />
                    </div>
                    <div>
                      <label htmlFor="course_offering_code" className="block text-sm font-medium text-gray-700 mb-1">
                        Course Code:
                      </label>
                      <select
                        id="course_offering_code"
                        value={formCourse ?? ""} // Handle null by defaulting to empty string
                        onChange={(e) => {
                          const value = e.target.value;
                          setFormCourse(value === "" ? null : value);
                        }}
                        className="w-full p-2 border border-gray-300 rounded shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        {/* MC requested a generic entry for 'no course associated' */}
                        <option value="">
                          General comment
                        </option>

                        {studentCourses.map((course) => (
                          <option key={course.course_offering_code} value={course.course_offering_code}>
                            {course.Course.course_name} - {course.course_code} - {course.course_offering_code} {/* Or course.name, or whatever your display property is */}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center">
                      <input
                        id="notePrivate"
                        type="checkbox"
                        checked={formPrivate}
                        onChange={(e) => setFormPrivate(e.target.checked)}
                        className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <label htmlFor="notePrivate" className="ml-2 block text-sm text-gray-900">
                        Private
                      </label>
                    </div>
                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={handleCancelForm}
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                      >
                        {isEditingNote ? 'Update Note' : 'Save Note'}
                      </button>
                    </div>
                  </form>
                ) : (
                  // Notes List
                  selectStudentNotes.length > 0 ? (

                    <ul className="list-none p-0 space-y-6 max-h-[70vh] overflow-y-auto">
                      {selectStudentNotes.map((note) => (
                        <li
                          key={note.note_id}
                          className="p-5 border border-blue-200 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow"
                        >
                          {/* Note Content */}
                          <div className="rich-text-content text-gray-800 leading-relaxed mb-4" dangerouslySetInnerHTML={{ __html: note.text }} />

                          <div className="text-xs sm:text-sm text-gray-600 flex flex-wrap gap-x-6 gap-y-1">
                            <div className="w-full sm:w-1/2">
                              <span className="font-semibold">Course:</span> {getCourseDisplayName(note.course_offering_code)}
                            </div>
                            <div className="w-full sm:w-1/2">
                              <span className="font-semibold">Added:</span> {new Date(note.date_added).toLocaleString()}
                            </div>
                            <div className="w-full sm:w-1/2">
                              <span className="font-semibold">Modified:</span> {new Date(note.date_modified).toLocaleString()}
                            </div>
                            <div className="w-full sm:w-1/2">
                              <span className="font-semibold">Private:</span> {note.private ? 'Yes' : 'No'}
                            </div>
                          </div>


                          {/* Actions */}
                          {!formActive && (
                            <div className="mt-4 flex justify-end gap-2">
                              <button
                                onClick={() => handleShowEditNoteForm(note)}
                                className="px-3 py-1.5 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 text-sm font-medium shadow-sm flex items-center gap-1"
                              >
                                <FontAwesomeIcon icon={faPenToSquare} />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteNote(note.note_id)}
                                className="px-3 py-1.5 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm font-medium shadow-sm flex items-center gap-1"
                              >
                                <FontAwesomeIcon icon={faTrash} />
                                Delete
                              </button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>

                  ) : (
                    <p className="text-gray-500 italic">No notes found for this student. Click "+ New Note" to add one.</p>
                  )
                )}
              </div>
            ) : (
              <div className="hidden md:flex md:w-full p-4 border border-dashed rounded-lg items-center justify-center bg-gray-50 min-h-[200px]">
                <p className="text-gray-400">Select a student from the list to view or add notes.</p>
              </div>
            )}
          </div>


        </div>
      </div>

    </>
  );
}

