import { useState } from 'react';

const Courses = () => {
  const [courses, setCourses] = useState([
    { id: 1, name: 'Web Development', completed: false, archived: false },
    { id: 2, name: 'Data Structures', completed: false, archived: false },
    { id: 3, name: 'Computer Networks', completed: false, archived: false }
  ]);

  const handleComplete = (id) => {
    const updated = courses.map(course =>
      course.id === id ? { ...course, completed: true } : course
    );
    setCourses(updated);
  };

  const handleArchive = (id) => {
    const updated = courses.map(course =>
      course.id === id ? { ...course, archived: true } : course
    );
    setCourses(updated);
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">My Courses</h1>
      <div className="space-y-4">
        {courses.map(course => (
          !course.archived && (
            <div
              key={course.id}
              className={`p-4 rounded shadow border ${
                course.completed ? 'bg-gray-200 text-gray-500' : 'bg-white'
              }`}
            >
              <h2 className="text-lg font-semibold">{course.name}</h2>
              {!course.completed && (
                <button
                  onClick={() => handleComplete(course.id)}
                  className="px-4 py-1 mt-2 mr-2 text-white bg-green-500 rounded hover:bg-green-600"
                >
                  Mark as Complete
                </button>
              )}
              <button
                onClick={() => handleArchive(course.id)}
                className="px-4 py-1 mt-2 text-white bg-red-500 rounded hover:bg-red-600"
              >
                Archive
              </button>
            </div>
          )
        ))}
      </div>
    </div>
  );
};

export default Courses;
