import { useState } from "react";
import Navbar from "../ui/NavBar";

export default function Csv() {
    const [files, setFiles] = useState([]);
    const [progress, setProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);

    const handleFileChange = (event) => {
        setFiles(Array.from(event.target.files)); // Convert FileList to an array
    };

    const handleUpload = () => {
        if (files.length === 0) {
            alert("Please select files to upload.");
            return;
        }

        setIsUploading(true);
        setProgress(0);

        // Simulate file upload progress
        const totalFiles = files.length;
        let uploadedFiles = 0;

        const interval = setInterval(() => {
            uploadedFiles++;
            setProgress((uploadedFiles / totalFiles) * 100);

            if (uploadedFiles === totalFiles) {
                clearInterval(interval);
                setIsUploading(false);
                alert("Files uploaded successfully!");
            }
        }, 500); // Simulate each file taking 500ms to upload
    };

    return (
        <>
            <Navbar />
            <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
                <h1 className="text-3xl font-bold mb-4">Upload CSV</h1>
                <label className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer mb-4">
                    Choose Files
                    <input
                        type="file"
                        accept=".csv"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                    />
                </label>
                {files.length > 0 && (
                    <ul className="mb-4">
                        {files.map((file, index) => (
                            <li key={index} className="text-gray-700">
                                {file.name}
                            </li>
                        ))}
                    </ul>
                )}
                <button
                    className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
                    onClick={handleUpload}
                    disabled={isUploading}
                >
                    {isUploading ? "Uploading..." : "Upload"}
                </button>
                {isUploading && (
                    <div className="w-full max-w-md bg-gray-300 rounded">
                        <div
                            className="bg-blue-500 text-xs font-medium text-white text-center p-0.5 leading-none rounded"
                            style={{ width: `${progress}%` }}
                        >
                            {Math.round(progress)}%
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}