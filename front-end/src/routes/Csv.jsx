import Navbar from "../ui/NavBar";

export default function Csv() {
    return (
        <>
            <Navbar />
            <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
                <h1 className="text-3xl font-bold mb-4">Upload CSV</h1>
                <label className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer mb-4">
                    Choose File
                    <input
                        type="file"
                        accept=".csv"
                        className="hidden"
                    />
                </label>
                <button className="bg-blue-500 text-white px-4 py-2 rounded">
                    Upload
                </button>
            </div>
        </>
    );
}