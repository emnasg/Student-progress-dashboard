import React, { useEffect, useState } from 'react';
import RichTextEditorTipTap from "../ui/RichTextEditorTipTap";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Swal from 'sweetalert2';
import sanitizeHtml from 'sanitize-html';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare, faTrash, faPlus } from '@fortawesome/free-solid-svg-icons';

export default function StudentNotesTable({ selectedStudentId }) {

    const [allStudentNotes, setAllStudentNotes] = useState([]);
    const [allCourses, setCourseOfferings] = useState([]);
    const [allStudentCourses, setStudentCourses] = useState([]);

    // State for form mode
    const [isAddingNewNote, setIsAddingNewNote] = useState(false);
    const [isEditingNote, setIsEditingNote] = useState(false);
    const [currentEditingNoteId, setCurrentEditingNoteId] = useState(null);

    // form field states - may need to add attachment data state here
    const [formText, setFormText] = useState("<p>Write your note here...</p>");
    const [formCourse, setFormCourse] = useState("");
    const [formPrivate, setFormPrivate] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStudentNotes = async () => {
            try {
                const token = sessionStorage.getItem("authToken");
                const currentUserId = Number(sessionStorage.getItem("user_id"));

                if (!token) {
                    throw new Error("No authentication token found");
                }

                const response = await fetch("http://localhost:3000/student-notes/student/" + selectedStudentId, {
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
                    .sort((a, b) => new Date(b.date_modified) - new Date(a.date_modified));
                setAllStudentNotes(notes);

            } catch (error) {
                console.error("Error fetching student notes:", error);
            }
        };

        fetchStudentNotes();
    }, [allStudentNotes]);

    // Fetch course offerings from the API
    useEffect(() => {
        const fetchStudentCourses = async () => {
            try {
                const token = sessionStorage.getItem("authToken");
                const userId = sessionStorage.getItem("user_id");

                if (!token) {
                    throw new Error("No authentication token found");
                }

                const response = await fetch("http://localhost:3000/course-students/student/" + selectedStudentId, {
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

                const filteredStudentCourses = data.data.data
                    .filter(item => item.Course_offering?.user_id == userId)
                    .map(item => ({
                        course_offering_code: item.course_offering_code,
                        course_code: item.Course_offering.course_code,
                        course_name: item.Course_offering.Course.course_name
                    }));

                setCourseOfferings(filteredStudentCourses);
            } catch (error) {
                console.error("Error fetching courses with names:", error);
            }
        };

        fetchStudentCourses();
    }, []);

    if (error) return <div>Error: {error}</div>;
    if (!allStudentNotes) return <div>Loading...</div>;

    const clearFormFields = () => {
        setFormText("");
        setFormCourse("");
        setFormPrivate(false);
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
            // console.log("newNote :" +  newNote.data);
            // console.log("newNote.note_id :" +  newNote.data.note_id);

            //setSelectStudentNotes(prevNotes => [...prevNotes, newNote.data]);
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

            // setSelectStudentNotes(prevNotes =>
            //     prevNotes.map(note =>
            //         note.note_id === updatedNote.data.note_id ? updatedNote.data : note
            //     )
            // );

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

        return `${course.course_name} – ${course.course_code} – ${course.course_offering_code}`;
    };

    const formActive = isAddingNewNote || isEditingNote;

    return (
        <>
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


            <div className="flex-1 notes-table print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                {selectedStudentId ? (
                    <div className="p-4 min-h-[200px] print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                        {/* Print-only header for notes section */}
                        <h2 className="hidden print:block print:font-bold print:text-lg print:mb-2">
                            {isAddingNewNote ? `New Note for: ${selectedStudentId}`
                                : isEditingNote ? `Edit Note for: ${selectedStudentId}`
                                    : `Notes for:  ${selectedStudentId}`}
                        </h2>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">
                                {isAddingNewNote ? `New Note for: ${selectedStudentId}`
                                    : isEditingNote ? `Edit Note for: ${selectedStudentId} `
                                        : `Notes for:  ${selectedStudentId}`}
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

                                        {allCourses.map((course) => (
                                            <option key={course.course_offering_code} value={course.course_offering_code}>
                                                {course.course_name} - {course.course_code} - {course.course_offering_code} {/* Or course.name, or whatever your display property is */}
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
                            allStudentNotes.length > 0 ? (
                                <ul className="list-none p-0 space-y-6 max-h-[70vh] overflow-y-auto print:max-h-full print:overflow-visible print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
                                    {allStudentNotes.map((note) => (
                                        <li
                                            key={note.note_id}
                                            className="p-5 border border-blue-200 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow print:break-inside-avoid print:mb-8 print:page-break-inside-avoid"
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

        </>
    );
}
