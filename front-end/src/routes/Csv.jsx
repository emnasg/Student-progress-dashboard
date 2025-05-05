import React, { useState } from "react";
import Navbar from "../ui/Navbar";

export default function Csv() {
  const [files, setFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0); // Total progress
  const [currentFile, setCurrentFile] = useState(""); // Current uploading file
  const [isUploading, setIsUploading] = useState(false); // Track if upload is in progress

  const handleDrop = (event) => {
    event.preventDefault();
    const droppedFiles = Array.from(event.dataTransfer.files);
    setFiles(droppedFiles);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      alert("No files to upload!");
      return;
    }

    setIsUploading(true); // Set uploading state to true
    let completedFiles = 0;
    setUploadProgress(0); // Reset progress

    for (const file of files) {
      const formData = new FormData();
      formData.append("files", file); // Ensure the field name matches the backend

      try {
        setCurrentFile(file.name); // Set the current file being uploaded

        const token = sessionStorage.getItem("authToken");
        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await fetch("http://localhost:3000/upload-csv", {
          method: "POST",
          body: formData,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }

        console.log(`Successfully uploaded ${file.name}`);
        completedFiles++;

        // Update total progress
        setUploadProgress(Math.round((completedFiles / files.length) * 100));
      } catch (error) {
        console.error(error.message);
        alert(`Error uploading ${file.name}: ${error.message}`);
      }
    }

    setFiles([]); // Clear the files after upload
    setUploadProgress(100); // Ensure progress bar stays at 100%
    setCurrentFile(""); // Clear current file indicator
    setIsUploading(false); // Set uploading state to false
  };

  return (
    <>
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
        <div
          className="w-full max-w-lg p-6 border-2 border-dashed border-gray-400 bg-white rounded-lg shadow-md hover:bg-gray-50"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <p className="text-center text-gray-600">
            Drag and drop your CSV files here, or click to select files.
          </p>
          <input
            type="file"
            multiple
            accept=".csv"
            onChange={(e) => setFiles(Array.from(e.target.files))}
            className="hidden"
            id="fileInput"
          />
          <label
            htmlFor="fileInput"
            className="block mt-4 text-center text-white bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded cursor-pointer"
          >
            Browse Files
          </label>
        </div>
        {files.length > 0 && (
          <div className="w-full max-w-lg mt-6 bg-white p-4 rounded-lg shadow-md">
            <h4 className="text-lg font-semibold text-gray-700">
              Files to upload:
            </h4>
            <ul className="mt-2 list-disc list-inside text-gray-600">
              {files.map((file, index) => (
                <li key={index}>{file.name}</li>
              ))}
            </ul>
          </div>
        )}
        {(isUploading || uploadProgress > 0) && (
          <div className="w-full max-w-lg mt-4">
            {currentFile && (
              <div className="bg-white p-4 rounded-lg shadow-md">
                <p className="text-gray-700">
                  Uploading: <strong>{currentFile}</strong>
                </p>
              </div>
            )}
            <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
              <div
                className="bg-green-500 h-2.5 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="text-center text-gray-600 mt-2">
              {uploadProgress}% completed
            </p>
          </div>
        )}
        <button
          className="mt-6 px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          onClick={handleUpload}
          disabled={isUploading} // Disable button while uploading
        >
          {isUploading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </>
  );
}