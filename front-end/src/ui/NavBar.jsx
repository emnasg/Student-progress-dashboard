import { Link } from 'react-router-dom';


export default function Navbar({ students, courses }) {
    return (
        <nav className="bg-cyan-500 border-b">
            <div className="max-w-screen-lg mx-auto flex items-center justify-between p-4">
                <Link to="/home" className="text-2xl font-semibold text-white">
                    Student Progress Dashboard
                </Link>
                <div className="hidden md:block">
                    <ul className="flex space-x-6">
                        <li>
                            <Link
                                to="/home"
                                className="text-white hover:text-blue-300"
                                aria-current="page"
                            >
                                Home
                            </Link>
                        </li>
                        <li>
                            <Link
                                to={`/students`}
                                state={{ allStudents: students, allCourses: courses }}
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent">
                                Students
                            </Link>
                        </li>
                        
                        <li>
                            <Link
                                to={`/courses`}
                                state={{ allCourses: courses }}
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent">
                                Courses
                            </Link>
                        </li>
                        
                        <li>
                            <Link
                                to="/csv"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent"
                            >
                                Upload CSV
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}