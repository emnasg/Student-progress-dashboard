import React, { useState } from "react";
import Navbar from "../ui/Navbar";

export default function Csv() {
  const [files, setFiles] = useState([]);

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

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      console.log([...formData.entries()]); // Logs the key-value pairs in FormData

      try {
        const token = sessionStorage.getItem("authToken");
        if (!token) {
          throw new Error("No authentication token found");
        }

        console.log("Sending file:", file.name);
        console.log([...formData.entries()]);

        const response = await fetch("http://localhost:3000/upload-csv", {
          method: "POST",
          body: formData,
          headers: {
            Authorization: `Bearer ${token}`, // Only include the Authorization header
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }

        console.log(`Successfully uploaded ${file.name}`);
      } catch (error) {
        console.error(error.message);
        alert(`Error uploading ${file.name}: ${error.message}`);
      }
    }

    alert("All files uploaded successfully!");
    setFiles([]); // Clear the files after upload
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
        <button
          className="mt-6 px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          onClick={handleUpload}
        >
          Upload
        </button>
      </div>
    </>
  );
}
