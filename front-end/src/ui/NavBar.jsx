import { Link } from "react-router-dom";

export default function Navbar() {
    return (
        <nav className="bg-cyan-500 border-b">
            <div className="max-w-screen-lg mx-auto flex items-center justify-between p-4">
                <Link to="/" className="text-2xl font-semibold text-white">
                    Student Progress Dashboard
                </Link>
                <div className="hidden md:block">
                    <ul className="flex space-x-6">
                        <li>
                            <Link
                                to="/"
                                className="text-white hover:text-blue-300"
                                aria-current="page"
                            >
                                Home
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/csv"
                                className="text-white hover:text-blue-300"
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