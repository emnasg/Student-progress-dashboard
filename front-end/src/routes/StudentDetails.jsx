import React from 'react';
import { useLocation, useParams } from 'react-router-dom';
import CustomTabs from '../ui/CustomTabs';
import Navbar from "../ui/NavBar";

export default function StudentDetails() {
  //#region Hooks and States
  const { id } = useParams();
  const location = useLocation();
  const studentData = location.state?.studentData;
  const courseData = location.state?.courseData;
  //#endregion

  console.log("Location object in StudentDetails:", location);
  console.log("Student Data: ", studentData);
  console.log("Student ID from URL: ", id);
  console.log("Course Data: ", courseData);

  //#region Attendance Chart helper functions + tooltip
  //#endregion

  //#region Mock Data for DBAS1200 grades
  
  //#endregion

  //#region Mock Data for INFT2100 grades
  
  //#endregion
  
  //#region Mock Data for DBAS1200 Attendance

  //#endregion

  //#region Mock Data for INFT2100 Attendance

  //#endregion

  //#region Combined Attendance chart for summary tab

  //#endregion

  //#region If studentData is not passed, show error message
  if (!studentData) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4">Student Not Found</h1>
          <p>No student data was passed to this page.</p>
          <p>Student ID from URL: {id}</p>
          <p>Student Data: {studentData}</p>
        </div>
      </>
    );
  }
  //#endregion


  //#region Tab Content Definitions

  //#endregion

  //#region Tab Content Definitions for INFT2100
  
  //#endregion


  //#region Summary Tab Content
  const summaryContent = (
    <div className="mt-4">
      <div className="flex gap-40 items-center mb-4">
        <h2 className="text-xl font-semibold">Course Grade Summary</h2>
        <h2 className="text-xl font-semibold">Final Grade Comparison</h2>
        <h2 className="text-xl font-semibold">Attendance Comparison</h2>
      </div>
    </div>

  );

  const tabsData = [
    {label: 'Summary', content: summaryContent},
  ];

  //#endregion

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">
          Student Details for {studentData.first_name} {studentData.last_name} (ID: {studentData.org_defined_id})
        </h1>
        <CustomTabs tabs={tabsData} />
      </div>
    </>
  );
}
//#endregion

