import React, { useState } from "react";
import Navbar from "../ui/Navbar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faX } from "@fortawesome/free-solid-svg-icons";

export default function Csv() {
  const [files, setFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0); // Total progress
  const [currentFile, setCurrentFile] = useState(""); // Current uploading file
  const [isUploading, setIsUploading] = useState(false); // Track if upload is in progress

  const handleRemoveFile = (index) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    const droppedItems = Array.from(event.dataTransfer.items);

    const csvFiles = [];

    const traverseFileTree = async (item) => {
      if (item.isFile) {
        const file = await new Promise((resolve) => item.file(resolve));
        if (file && file.name.toLowerCase().endsWith(".csv")) {
          csvFiles.push(file);
        }
      } else if (item.isDirectory) {
        const reader = item.createReader();
        const entries = await new Promise((resolve) =>
          reader.readEntries(resolve)
        );
        for (const entry of entries) {
          await traverseFileTree(entry);
        }
      }
    };

    // Process all dropped items (files and folders)
    await Promise.all(
      droppedItems.map(async (item) => {
        const entry = item.webkitGetAsEntry();
        if (entry) {
          await traverseFileTree(entry);
        }
      })
    );

    if (csvFiles.length === 0) {
      alert("No CSV files found in the folder.");
    } else {
      setFiles((prevFiles) => [...prevFiles, ...csvFiles]);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      alert("No files to upload!");
      return;
    }

    // Filter files to keep only the most recent ones based on their timestamps
    const uniqueFiles = {};
    files.forEach((file) => {
      // Regex to split the name and timestamp (supports both grades/attendance formats)
      const match = file.name.match(
        /^(.*?)(?:_(\d{4}-\d{2}-\d{2}T\d{6})|_(\d{4}-\d{2}-\d{2}-\d{2}-\d{2}))?\.csv$/
      );
      if (match) {
        const baseName = match[1]; // Extract the base name
        const timestamp = match[2] || match[3]; // Extract the timestamp (either format)

        // Parse the timestamp into a Date object
        const parsedTimestamp = timestamp
          ? new Date(timestamp.replace(/-/g, ":").replace("T", " "))
          : new Date(0);

        // Keep the file with the most recent timestamp
        if (
          !uniqueFiles[baseName] ||
          uniqueFiles[baseName].timestamp < parsedTimestamp
        ) {
          uniqueFiles[baseName] = { file, timestamp: parsedTimestamp };
        }
      }
    });

    // Extract the files to upload
    const filesToUpload = Object.values(uniqueFiles).map((entry) => entry.file);

    setIsUploading(true); // Set uploading state to true
    let completedFiles = 0;
    setUploadProgress(0); // Reset progress

    for (const file of filesToUpload) {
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
          setFiles([]);
          throw new Error(`Failed to upload ${file.name}`);
        }

        const data = await response.json();
        if (data.data.successfulUploads === 0) {
          throw new Error(`${data.data.results[0].error}`);
        }
        console.log(`Successfully uploaded ${file.name}`);
        completedFiles++;

        // Update total progress
        setUploadProgress(
          Math.round((completedFiles / filesToUpload.length) * 100)
        );
      } catch (error) {
        console.error(error.message);
        alert(`Error uploading ${file.name}: ${error.message}`);
      }
    }

    setFiles([]); // Clear the files after upload
    setUploadProgress(100); // Ensure progress bar stays at 100%
    setCurrentFile(""); // Clear current file indicator
    setIsUploading(false); // Set uploading state to false

    // Display upload report
    alert(
      `Upload completed! ${completedFiles} out of ${filesToUpload.length} files uploaded successfully.`
    );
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
            <ul className="mt-2 text-gray-600">
              {files.map((file, index) => (
                <React.Fragment key={index}>
                  <li className="flex justify-between items-center py-2">
                    <span>{file.name}</span>
                    <button
                      onClick={() => handleRemoveFile(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <FontAwesomeIcon icon={faX} />
                    </button>
                  </li>
                  {index < files.length - 1 && (
                    <hr className="border-gray-300" />
                  )}
                </React.Fragment>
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
