import { faX } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { CloudArrowUp, IconContext } from "@phosphor-icons/react";
import React, { useState } from "react";
import Swal from "sweetalert2";
import Navbar from "../ui/NavBar";

export default function Csv() {
  const [files, setFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0); // Total progress
  const [currentFile, setCurrentFile] = useState(""); // Current uploading file
  const [isUploading, setIsUploading] = useState(false); // Track if upload is in progress

  const [uploadTotals, setUploadTotals] = useState({
    course: 0,
    courseStudent: 0,
    attendanceStatus: 0,
    gradeCategory: 0,
    student: 0,
  });

  const handleRemoveFile = (index) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const parseTimestamp = (timestamp) => {
    if (!timestamp) return null;
    if (timestamp.includes("T")) {
      // Format: 2025-05-05T143034
      return timestamp.replace(/(\d{2})(\d{2})(\d{2})$/, "$1:$2:$3");
    } else if (timestamp.match(/^\d{4}-\d{2}-\d{2}-\d{2}-\d{2}$/)) {
      // Format: 2025-05-05-14-24 (no time)
      const currentTime = new Date();
      const seconds = String(currentTime.getSeconds()).padStart(2, "0");
      const formattedTimestamp = timestamp
        .replace(/-/g, "")
        .replace(
          /(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/,
          "$1-$2-$3T$4:$5:" + seconds
        );
      return formattedTimestamp;
    } else {
      return null; // Return null for invalid formats
    }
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

  const handleRemoveAllFiles = () => {
    setFiles([]); // Clear all files
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleUpload = async () => {
    const skippedFiles = [];

    if (files.length === 0) {
      alert("No files to upload!");
      return;
    }

    // Fetch upload history
    let uploadHistory = [];
    try {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const historyResponse = await fetch(
        "http://localhost:3000/upload-csv/history",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!historyResponse.ok) {
        throw new Error("Failed to fetch upload history");
      }

      uploadHistory = await historyResponse.json();
    } catch (error) {
      console.error("Error fetching upload history:", error.message);
      alert("Could not fetch upload history. Please try again later.");
      return;
    }

    // Parse upload history to get the latest timestamps for each file
    const historyTimestamps = {};
    uploadHistory.data.forEach((report) => {
      const match = report.file_name.match(
        /^(.*?)(?:_(\d{4}-\d{2}-\d{2}T\d{6})|_(\d{4}-\d{2}-\d{2}-\d{2}-\d{2}))?\.csv$/
      );
      if (match) {
        const baseName = match[1];
        const timestamp = match[2] || match[3];
        const parsedTimestamp = parseTimestamp(timestamp);

        if (
          !historyTimestamps[baseName] ||
          historyTimestamps[baseName] < parsedTimestamp
        ) {
          historyTimestamps[baseName] = parsedTimestamp;
        }
      }
    });

    // Check for conflicts and prompt the user
    const conflictingFiles = [];
    files.forEach((file) => {
      const match = file.name.match(
        /^(.*?)(?:_(\d{4}-\d{2}-\d{2}T\d{6})|_(\d{4}-\d{2}-\d{2}-\d{2}-\d{2}))?\.csv$/
      );
      if (match) {
        const baseName = match[1];
        const timestamp = match[2] || match[3];
        const parsedTimestamp = parseTimestamp(timestamp);

        if (
          historyTimestamps[baseName] &&
          parsedTimestamp <= historyTimestamps[baseName]
        ) {
          conflictingFiles.push(file.name);
        }
      }
    });

    if (conflictingFiles.length > 0) {
      const { isConfirmed } = await Swal.fire({
        title: "Conflicting Files Detected",
        html: `The following files have a more recent version already uploaded:<br><br>${conflictingFiles
          .map((file) => `<div>${file}</div>`)
          .join("")}<br>Are you sure you want to upload them?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, upload them",
        cancelButtonText: "Cancel",
      });

      if (!isConfirmed) {
        setFiles([]); // Clear selected files if cancelled
        setUploadProgress(0); // Reset progress
        setCurrentFile(""); // Clear current file indicator
        setIsUploading(false); // Ensure uploading state is false
        return;
      }
    }

    // Filter files to keep only the most recent ones based on their timestamps
    const uniqueFiles = {};
    files.forEach((file) => {
      const match = file.name.match(
        /^(.*?)(?:_(\d{4}-\d{2}-\d{2}T\d{6})|_(\d{4}-\d{2}-\d{2}-\d{2}-\d{2}))?\.csv$/
      );
      if (match) {
        const baseName = match[1];
        const timestamp = match[2] || match[3];
        const parsedTimestamp = timestamp
          ? new Date(timestamp.replace(/(\d{2})(\d{2})(\d{2})$/, "$1:$2:$3"))
          : new Date(0);
        if (
          !uniqueFiles[baseName] ||
          uniqueFiles[baseName].timestamp < parsedTimestamp
        ) {
          uniqueFiles[baseName] = { file, timestamp: parsedTimestamp };
        } else {
          skippedFiles.push(file.name);
        }
      }
    });

    // Extract the files to upload
    const filesToUpload = Object.values(uniqueFiles).map((entry) => entry.file);

    setIsUploading(true); // Set uploading state to true
    let completedFiles = 0;
    setUploadProgress(0); // Reset progress

    // Reset totals before upload
    let totals = {
      course: 0,
      courseStudent: 0,
      attendanceStatus: 0,
      gradeCategory: 0,
      student: 0,
    };

    for (const file of filesToUpload) {
      const formData = new FormData();
      formData.append("files", file);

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
        completedFiles++;

        // --- Accumulate uploadReport totals ---
        const lastResult = data.data.results[data.data.results.length - 1];
        if (lastResult && lastResult.uploadReport) {
          totals.course += lastResult.uploadReport.course || 0;
          totals.courseStudent += lastResult.uploadReport.courseStudent || 0;
          totals.attendanceStatus += lastResult.uploadReport.attendanceStatus || 0;
          totals.gradeCategory += lastResult.uploadReport.gradeCategory || 0;
          totals.student += lastResult.uploadReport.student || 0;
        }
        // --------------------------------------

        // Update total progress
        setUploadProgress(
          Math.round((completedFiles / filesToUpload.length) * 100)
        );
      } catch (error) {
        console.error(error.message);
        alert(`Error uploading ${file.name}: ${error.message}`);
      }
    }

    setUploadTotals((prevTotals) => ({
      course: prevTotals.course + totals.course,
      courseStudent: prevTotals.courseStudent + totals.courseStudent,
      attendanceStatus: prevTotals.attendanceStatus + totals.attendanceStatus,
      gradeCategory: prevTotals.gradeCategory + totals.gradeCategory,
      student: prevTotals.student + totals.student,
    }));

    setFiles([]); // Clear the files after upload
    setUploadProgress(100); // Ensure progress bar stays at 100%
    setCurrentFile(""); // Clear current file indicator
    setIsUploading(false); // Set uploading state to false

    const totalsHtml = `
  <div style="text-align:left">
    <strong>Total records added/removed:</strong>
    <ul>
      <li>Courses: ${uploadTotals.course + totals.course}</li>
      <li>Course-Students links: ${uploadTotals.courseStudent + totals.courseStudent}</li>
      <li>Attendance Status: ${uploadTotals.attendanceStatus + totals.attendanceStatus}</li>
      <li>Grade Categories: ${uploadTotals.gradeCategory + totals.gradeCategory}</li>
      <li>Students: ${uploadTotals.student + totals.student}</li>
    </ul>
  </div>
    `;

    if (skippedFiles.length > 0) {
      Swal.fire({
        title: "Some Files Were Skipped!",
        html: `The following files were skipped, as a newer version was being uploaded in this session:<br><br>${skippedFiles
          .map((file) => `<div>${file}</div>`)
          .join("")}`,
        icon: "warning",
        confirmButtonText: "OK",
      }).then(() => {
        // Show the upload report after the skipped files alert is acknowledged
        Swal.fire({
          title: "Upload Completed",
          html: `Upload completed! ${completedFiles} out of ${filesToUpload.length} files uploaded successfully.<br><br>${totalsHtml}`,
          icon: "success",
          confirmButtonText: "OK",
        });
      });
    } else {
      // If no skipped files, directly show the upload report
      Swal.fire({
        title: "Upload Completed",
        html: `Upload completed! ${completedFiles} out of ${filesToUpload.length} files uploaded successfully.<br><br>${totalsHtml}`,
        icon: "success",
        confirmButtonText: "OK",
      });
    }
  };

  return (
    <>
      <Navbar />
      <div className="flex flex-col items-center justify-center bg-gray-100">
        <div className="flex flex-col justify-center max-w-[1536px] items-center mt-16 mb-[112px] bg-white h-[592px] px-[408px] py-[104px]">
          <div
            className="flex flex-col items-center p-16 w-[720px] gap-10 border-2 border-dashed border-[#D5D9E2] bg-white rounded-2xl hover:bg-gray-100"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <IconContext.Provider
              value={{
                color: "white",
                size: 24,
                weight: "regular",
                mirrored: false,
              }}
            >
              <div>
                <CloudArrowUp className="flex items-center bg-[#1677FF] w-14 h-14 p-4 gap-1 rounded-full"></CloudArrowUp>
              </div>
            </IconContext.Provider>
            <div className="flex flex-col gap-6 items-center">
              <h1 className="text-center text-[#23272E] text-[38px] not-italic leading-[46px] text-wrap font-semibold tracking-tight">
                Upload{" "}
                <abbr
                  title="Comma-Separated Values"
                  className="top-full decoration-dotted decoration-1 cursor-help"
                >
                  CSV
                </abbr>{" "}
                file
              </h1>
              <p className="flex flex-col text-center text-4 leading-6 text-wrap text-[#23272E]">
                Click "Browse" button to select files or Drag and drop your
                &quot;.csv&quot; files here
              </p>
              <input
                type="file"
                multiple
                accept=".csv"
                onChange={(e) =>
                  setFiles((prevFiles) => [
                    ...prevFiles,
                    ...Array.from(e.target.files),
                  ])
                }
                className="hidden"
                id="fileInput"
              />
              <label
                htmlFor="fileInput"
                className="flex flex-col items-center justify-center text-white bg-[#1677FF] hover:bg-blue-600 gap-1 px-4 py-2 rounded-full cursor-pointer w-52 h-10"
              >
                Browse
              </label>
            </div>
          </div>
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
            <button
              onClick={handleRemoveAllFiles}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Remove All
            </button>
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
          className="px-6 py-2 m-4 bg-green-500 text-white rounded hover:bg-green-600"
          onClick={handleUpload}
          disabled={isUploading} // Disable button while uploading
        >
          {isUploading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </>
  );
}