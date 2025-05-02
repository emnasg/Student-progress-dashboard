import { useState } from 'react';

const Courses = () => {
  const [activeTab, setActiveTab] = useState('active');
  const [courses, setCourses] = useState([
    { id: 1, name: 'Web Development', completed: false, archived: false, term: 'Winter 2025' },
    { id: 2, name: 'Data Structures', completed: false, archived: false, term: 'Summer 2025' },
    { id: 3, name: 'Computer Networks', completed: false, archived: true, term: 'Fall 2025' }
  ]);

  const handleComplete = (id) => {
    setCourses(courses.map(course =>
      course.id === id ? { ...course, completed: true } : course
    ));
  };

  const handleArchiveToggle = (id) => {
    setCourses(courses.map(course =>
      course.id === id ? { ...course, archived: !course.archived } : course
    ));
  };

  const filteredCourses = courses.filter(course =>
    activeTab === 'active' ? !course.archived : course.archived
  );

  const terms = [...new Set(filteredCourses.map(c => c.term))];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Courses</h1>
      <div className="flex mb-4 space-x-4">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2 rounded ${activeTab === 'active' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Active Courses
        </button>
        <button
          onClick={() => setActiveTab('archived')}
          className={`px-4 py-2 rounded ${activeTab === 'archived' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Archived Courses
        </button>
      </div>
      {terms.map(term => (
        <div key={term} className="mb-6">
          <h2 className="text-lg font-semibold mb-2">{term}</h2>
          <div className="space-y-4">
            {filteredCourses.filter(course => course.term === term).map(course => (
              <div
                key={course.id}
                className={`p-4 rounded shadow border ${course.completed ? 'bg-gray-200 text-gray-500' : 'bg-white'}`}
              >
                <h2 className="text-lg font-semibold">{course.name}</h2>
                {activeTab === 'active' && !course.completed && (
                  <button
                    onClick={() => handleComplete(course.id)}
                    className="px-4 py-1 mt-2 mr-2 text-white bg-green-500 rounded hover:bg-green-600"
                  >
                    Mark as Complete
                  </button>
                )}
                <button
                  onClick={() => handleArchiveToggle(course.id)}
                  className="px-4 py-1 mt-2 text-white bg-red-500 rounded hover:bg-red-600"
                >
                  {course.archived ? 'Unarchive' : 'Archive'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Courses;
