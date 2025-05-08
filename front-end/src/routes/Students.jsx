import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from "../ui/NavBar";
//import RichTextEditor from "../ui/RichTextEditor";
import RichTextEditorTipTap from "../ui/RichTextEditorTipTap";

export default function Students() {
  const location = useLocation();
  const allStudentsData = location.state?.allStudents || [];
  const allCoursesData = location.state?.allCourses || [];

  // const sampleNotes = [
  //   {
  //     note_id: 100,
  //     text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  //     date_added: "2024-01-15T10:30:00Z",
  //     date_modified: "2024-01-18T14:45:10Z",
  //     user_id: 1,
  //     student_id: "W0913465",
  //     course_offering_code: "4755",
  //     private: false
  //   },
  //   {
  //     note_id: 200,
  //     text: "Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet, ante. Donec eu libero sit amet quam egestas semper. Aenean ultricies mi vitae est.",
  //     date_added: "2024-02-20T09:15:22Z",
  //     date_modified: "2024-02-20T09:15:22Z",
  //     user_id: 1,
  //     student_id: "W0913465",
  //     course_offering_code: "4755",
  //     private: true
  //   },
  //   {
  //     note_id: 300,
  //     text: "Nullam quis ante. Etiam sit amet orci eget eros faucibus tincidunt. Duis leo. Sed fringilla mauris sit amet nibh. Donec sodales sagittis magna.",
  //     date_added: "2024-03-10T11:05:50Z",
  //     date_modified: "2024-03-12T16:20:05Z",
  //     user_id: 1,
  //     student_id: "W6529583",
  //     course_offering_code: "4755",
  //     private: false
  //   },
  //   {
  //     note_id: 400,
  //     text: "Curabitur ullamcorper ultricies nisi. Nam eget dui. Etiam rhoncus. Maecenas tempus, tellus eget condimentum rhoncus, sem quam semper libero, sit amet adipiscing sem neque sed ipsum. Nam quam nunc, blandit vel, luctus pulvinar, hendrerit id, lorem.",
  //     date_added: "2024-04-05T13:00:00Z",
  //     date_modified: "2024-04-07T08:30:15Z",
  //     user_id: 1,
  //     student_id: "W6529583",
  //     course_offering_code: "4755",
  //     private: true
  //   },
  //   {
  //     note_id: 500,
  //     text: "Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem.",
  //     date_added: "2024-09-01T18:22:30Z",
  //     date_modified: "2024-09-01T18:22:30Z",
  //     user_id: 1,
  //     student_id: "W7002417",
  //     course_offering_code: "4755",
  //     private: false
  //   },
  //   {
  //     note_id: 600,
  //     text: "Integer tincidunt. Cras dapibus. Vivamus elementum semper nisi. Aenean vulputate eleifend tellus. Aenean leo ligula, porttitor eu, consequat vitae, eleifend ac, enim.",
  //     date_added: "2025-01-10T07:45:00Z",
  //     date_modified: "2025-01-11T11:55:30Z",
  //     user_id: 1,
  //     student_id: "W7002417",
  //     course_offering_code: "4755",
  //     private: true
  //   },
  //   {
  //     note_id: 700,
  //     text: "Altera sententia est, quae definit amicitiam paribus officiis ac voluntatibus. Hoc quidem est nimis exigue et exiliter ad calculos vocare amicitiam, ut par sit ratio acceptorum et datorum. Divitior mihi et affluentior videtur esse vera amicitia.",
  //     date_added: "2025-02-14T12:00:00Z",
  //     date_modified: "2025-02-14T12:00:00Z",
  //     user_id: 1,
  //     student_id: "W6514648",
  //     course_offering_code: "4755",
  //     private: false
  //   },
  //   {
  //     note_id: 800,
  //     text: "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam. Eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.",
  //     date_added: "2025-03-01T09:30:45Z",
  //     date_modified: "2025-03-03T17:10:20Z",
  //     user_id: 1,
  //     student_id: "W6514648",
  //     course_offering_code: "4755",
  //     private: true
  //   },
  //   {
  //     note_id: 900,
  //     text: "Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit. Sed quia non numquam eius modi tempora incidunt ut labore et dolore magnam aliquam quaerat voluptatem. Ut enim ad minima veniam.",
  //     date_added: "2025-04-22T16:18:00Z",
  //     date_modified: "2025-04-25T10:05:55Z",
  //     user_id: 1,
  //     student_id: "W1076109",
  //     course_offering_code: "4755",
  //     private: false
  //   },
  //   {
  //     note_id: 1000,
  //     text: "Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur. Vel illum qui dolorem eum fugiat quo voluptas nulla pariatur. At vero eos et accusamus et iusto odio dignissimos ducimus.",
  //     date_added: "2025-05-05T11:11:11Z",
  //     date_modified: "2025-05-05T11:11:11Z",
  //     user_id: 1,
  //     student_id: "W1076109",
  //     course_offering_code: "4755",
  //     private: true
  //   }
  // ];

  const [allStudents, setAllStudents] = useState(allStudentsData);  // student data won't be updated, could remove?
  const [allCourses, setAllCourses] = useState(allCoursesData);     // course data won't be updated, could remove?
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


  // const [isAddingNewNote, setIsAddingNewNote] = useState(false);
  // const [newNoteText, setNewNoteText] = useState("");
  // const [newNoteCourse, setNewNoteCourse] = useState("");
  // const [newNotePrivate, setNewNotePrivate] = useState(false);

  // const handleSelectStudent  = (studentId, firstName, lastName) => {
  //   setSelectedStudentId(studentId);
  //   setSelectedStudentName(`${firstName} ${lastName}`);
  //   setIsAddingNewNote(false);
  //   const notes = sampleNotes.filter(note => note.student_id === studentId);
  //   setSelectStudentNotes(notes);
  // };

  useEffect(() => {
    const fetchStudentNotes = async () => {
      try {
        const token = sessionStorage.getItem("authToken");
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
        setAllStudentNotes(data.data);
        //setAllStudentNotes([...sampleNotes, ...data.data]);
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
    } else {
      setSelectStudentNotes([]); // Clear notes if no student is selected
    }
  }, [selectedStudentId, allStudentNotes]);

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

    if (!formText.trim()) {
      alert("Note text cannot be empty.");
      return;
    }

    const now = new Date().toISOString();

    if (isAddingNewNote) {
      const newNote = {
        text: formText,
        date_added: now,
        date_modified: now,
        user_id: 1, // grab current user's id
        student_id: selectedStudentId,
        course_offering_code: formCourse,
        attachments: null,
        private: formPrivate,
      };
      submitNote(newNote);

    } else if (isEditingNote && currentEditingNoteId) {

      const updatedNote = {
        text: formText,
        course_offering_code: formCourse,
        private: formPrivate,
        date_modified: new Date().toISOString(),
      };

      updateNote(currentEditingNoteId, updatedNote);
    }
    handleCancelForm(); // Reset form state and hide form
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
      // console.log("newNote :" +  newNote.data);
      // console.log("newNote.note_id :" +  newNote.data.note_id);

      setSelectStudentNotes(prevNotes => [...prevNotes, newNote.data]);
      setAllStudentNotes(prevNotes => [...prevNotes, newNote.data]);

    } catch (err) {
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

    } catch (err) {
      console.error('Update failed:', err.message);
    }
  };

  const handleDeleteNote = async (noteIdToDelete) => {
    if (!confirm("Are you sure you want to delete this note? This cannot be undone.")) {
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

    } catch (error) {
      console.error("Error deleting note:", error.message);
      alert("Failed to delete the note. Please try again.");
    }
  };


  const formActive = isAddingNewNote || isEditingNote;

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-4">
        {/* Main flex container for side-by-side layout */}
        <div className="flex flex-col md:flex-row md:space-x-6">

          {/* Left Column */}
          <div className="w-full md:w-1/2 lg:w-2/5 xl:w-1/3 mb-6 md:mb-0">
            <h1 className="text-2xl font-bold mb-4">All Students</h1>
            {allStudents.length > 0 ? (
              <ul className="list-none pl-0">
                {allStudents.map((student) => (
                  <li key={student.org_defined_id} className="mb-2 p-2 rounded shadow-sm hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="w-24 md:w-32 text-gray-600">{student.org_defined_id}</span>
                        <span className="w-24 md:w-32">{student.first_name}</span>
                        <span className="w-24 md:w-32">{student.last_name}</span>
                      </div>
                      {/* Button to trigger selection - or click the row itself */}
                      <button
                        onClick={() => handleSelectStudent(student.org_defined_id, student.first_name, student.last_name)}
                        className={`ml-2 px-3 py-1 text-white rounded hover:bg-blue-600 text-sm transition-colors
                                    ${selectedStudentId === student.org_defined_id ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-500'}`}
                      >
                        {selectedStudentId === student.org_defined_id ? 'Selected' : 'Notes'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No students found.</p>
            )}
          </div>

          {/* Notes/Form Section (Right Column) */}
          <div className="w-full md:w-1/2 lg:w-3/5 xl:w-2/3">
            {selectedStudentId ? (
              <div className="p-4 min-h-[200px]">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">
                    {isAddingNewNote ? `New Note for:  W${selectedStudentId} - ${selectedStudentName}`
                      : isEditingNote ? `Edit Note for:  W${selectedStudentId} - ${selectedStudentName}`
                        : `Notes for:  ${selectedStudentId} - ${selectedStudentName}`}
                  </h2>
                  {!formActive && (
                    <button
                      onClick={handleShowNewNoteForm}
                      className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 text-m"
                    >
                      + New Note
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

                        { /* TODO: filter courses for the selected student (enrollment_id from Course_Student) and by current user id */}
                        {allCourses.map((course) => (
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
                    <ul className="list-none pl-0 space-y-3 max-h-[70vh]">
                      {selectStudentNotes.map((note) => (
                        <li key={note.note_id} className="p-3 border rounded bg-gray-50 hover:shadow-md">
                          <div className="text-m whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: note.text }} />
                          <div className="text-m mt-2 space-y-1">
                            <p><strong>Course:</strong> {note.course_offering_code}</p>
                            <p><strong>Added:</strong> {new Date(note.date_added).toLocaleString()}</p>
                            <p><strong>Modified:</strong> {new Date(note.date_modified).toLocaleString()}</p>
                            <p><strong>Private:</strong> {note.private ? 'Yes' : 'No'}</p>
                          </div>
                          <div className="mt-3 text-right">
                            {!formActive && ( // Only show Edit if no form is active
                              <div>
                                <button
                                  onClick={() => handleShowEditNoteForm(note)}
                                  className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-m"
                                >
                                  Edit
                                </button>
                                &nbsp;
                                <button
                                  onClick={() => handleDeleteNote(note.note_id)}
                                  className="px-3 py-1 bg-red-500 text-white rounded hover:bg-yellow-600 text-m"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500">No notes found for this student. Click "+ New Note" to add one.</p>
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

