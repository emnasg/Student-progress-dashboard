import React, { useEffect, useState } from "react";
import Navbar from "../ui/NavBar";

export default function UploadHistory() {
  const [history, setHistory] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "upload_date", direction: "desc" });
  const [searchTerm, setSearchTerm] = useState(""); // <-- Add search term state
  // Test Comment

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = sessionStorage.getItem("authToken");
        const response = await fetch("http://localhost:3000/upload-csv/history", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) throw new Error("Failed to fetch upload history");
        const data = await response.json();
        setHistory(data.data);
      } catch (error) {
        console.error("Error fetching upload history:", error);
      }
    };
    fetchHistory();
  }, []);

  const sortData = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedHistory = [...history].sort((a, b) => {
    let aValue = a[sortConfig.key];
    let bValue = b[sortConfig.key];

    // For nested User fields
    if (sortConfig.key.startsWith("User.")) {
      const field = sortConfig.key.split(".")[1];
      aValue = a.User?.[field] || "";
      bValue = b.User?.[field] || "";
    }

    if (aValue === null) aValue = "";
    if (bValue === null) bValue = "";

    if (typeof aValue === "string" && typeof bValue === "string") {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  // Filter by file name
  const filteredHistory = sortedHistory.filter((row) =>
    row.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const headers = [
    { label: "File Name", key: "file_name" },
    { label: "Uploaded By", key: "User.last_name" },
    { label: "Upload Date", key: "upload_date" },
    { label: "Status", key: "status" },
    { label: "Record Count", key: "record_count" },
  ];

  return (
    <>
      <Navbar />
      <div className="overflow-x-auto p-4 max-w-screen-lg mx-auto">
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by file name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 w-full max-w-xs focus:outline-none focus:ring focus:border-blue-300"
          />
        </div>
        <table className="min-w-full border-collapse bg-white shadow rounded print:w-full print:text-xs print:break-inside-avoid print:mb-8 print:page-break-inside-avoid">
          <thead className="print:table-header-group">
            <tr>
              {headers.map((header) => (
                <th
                  key={header.key}
                  onClick={() => sortData(header.key)}
                  className="cursor-pointer border-b-2 border-gray-200 px-4 py-2 text-left font-semibold bg-gray-50 hover:bg-gray-100 select-none"
                >
                  {header.label}
                  {sortConfig.key === header.key ? (
                    sortConfig.direction === "asc" ? " ▲" : " ▼"
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="print:break-inside-avoid">
            {filteredHistory.map((row) => (
              <tr key={row.upload_id} className="hover:bg-gray-50">
                <td className="px-4 py-2 border-b border-gray-100">{row.file_name}</td>
                <td className="px-4 py-2 border-b border-gray-100">
                  {row.User ? `${row.User.last_name}, ${row.User.first_name}` : ""}
                </td>
                <td className="px-4 py-2 border-b border-gray-100">
                  {new Date(row.upload_date).toLocaleString()}
                </td>
                <td className="px-4 py-2 border-b border-gray-100">{row.status}</td>
                <td className="px-4 py-2 border-b border-gray-100">{row.record_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}