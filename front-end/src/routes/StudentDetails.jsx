import React, { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import Navbar from "../ui/NavBar";

export default function StudentDetails() {
  //#region Hooks and States
  const { id } = useParams();
  const location = useLocation();
  const studentData = location.state?.studentData;
  const [activeTab, setActiveTab] = useState('DBAS1200');
  const [isDBASChartVisible, setIsDBASChartVisible] = useState(false);
  const [isINFTChartVisible, setIsINFTChartVisible] = useState(false);
  const [isDBASAttendanceVisible, setIsDBASAttendanceVisible] = useState(false);
  const [isInftAttendanceVisible, setIsInftAttendanceVisible] = useState(false);

  //#endregion
  
  console.log("Location object in StudentDetails:", location);
  console.log("Student Data: ", studentData);
  console.log("Student ID from URL: ", id);

  //#region Attendance Chart helper functions + tooltip
  const getSundayOfWeek = (date) => {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(date.setDate(diff));
  };

  const getMonthName = (month) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[month];
  };
  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length > 0) {
      return (
        <div className="bg-white p-2 border rounded shadow-md">
          <p className="label">{label}</p>
          {payload.find(item => item.dataKey === 'DBAS') && (
            <>
              <p className="intro">{`DBAS1200 Attendance: ${payload.find(item => item.dataKey === 'DBAS').value.toFixed(2)}%`}</p>
              {payload.find(item => item.dataKey === 'DBAS')?.payload?.DBASAbsentDates?.length > 0 && (
                <div>
                  <p className="desc">DBAS1200 Absent on:</p>
                  <ul>
                    {payload.find(item => item.dataKey === 'DBAS').payload.DBASAbsentDates.map((date, index) => (
                      <li key={index}>{date}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
          {payload.find(item => item.dataKey === 'INFT') && (
            <>
              <p className="intro">{`INFT2100 Attendance: ${payload.find(item => item.dataKey === 'INFT').value.toFixed(2)}%`}</p>
              {payload.find(item => item.dataKey === 'INFT')?.payload?.INFTAbsentDates?.length > 0 && (
                <div>
                  <p className="desc">INFT2100 Absent on:</p>
                  <ul>
                    {payload.find(item => item.dataKey === 'INFT').payload.INFTAbsentDates.map((date, index) => (
                      <li key={index}>{date}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      );
    }
    return null;
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    if (tabId !== 'dbas1200') {
      setIsDBASChartVisible(false);
      setIsDBASAttendanceVisible(false);
    }
    if (tabId !== 'inft2100') {
      setIsINFTChartVisible(false);
      setIsINFTAttendanceVisible(false);
    }
  };
  //#endregion

  //#region Mock Data for DBAS1200 grades
  // Course 1: DBAS1200-4857
  const dbasCourseName = "DBAS1200";
  const dbasOfferingCode = "4857";
  const dbasStudentGrades = {
    assignments: [
      { name: "Assignment 1", grade: 0.5 },
      { name: "Assignment 2", grade: 0.4 },
      { name: "Assignment 3", grade: 0.33 },
      { name: "Assignment 4", grade: 0.50 },
    ],
    quizzes: [
      { name: "Quiz 1", grade: 0.75 },
      { name: "Quiz 2", grade: 0.8 },
      { name: "Quiz 3", grade: 0.77 },
      { name: "Quiz 4", grade: 0.92 },
      { name: "Quiz 5", grade: 0.85 },
      { name: "Quiz 6", grade: 0.87 },
      { name: "Quiz 7", grade: 0.64 },
      { name: "Quiz 8", grade: 0.00 },
      { name: "Quiz 9", grade: 0.05 },
      { name: "Quiz 10", grade: 0.00 },
    ],
  };

  const dbasAssignmentWeight = 0.2;
  const dbasQuizWeight = 0.02;

  //calculate the total dbas assignment grade
  const totalDbasAssignmentGrade = dbasStudentGrades.assignments.reduce((total, assignment) =>
    total + (assignment.grade !== null ? assignment.grade * dbasAssignmentWeight : 0), 0);

  //caluclate the total dbas quiz grade
  const totalDbasQuizGrade = dbasStudentGrades.quizzes.reduce((total, quiz) =>
    total + (quiz.grade !== null ? quiz.grade * dbasQuizWeight : 0), 0);

  //calculate dbas final grade
  const dbasFinalGrade = (totalDbasAssignmentGrade + totalDbasQuizGrade) * 100;
  //prepare dbas data for assignment bar chart
  const dbasAssignmentChartData = dbasStudentGrades.assignments.map(assignment => ({
    name: assignment.name,
    grade: assignment.grade !== null ? assignment.grade * 100 : 0,
  }));
  //prepare dbas data for quiz bar chart
  const dbasQuizChartData = dbasStudentGrades.quizzes.map(quiz => ({
    name: quiz.name,
    grade: quiz.grade !== null ? quiz.grade * 100 : 0,
  }));

  const handleToggleDBASChart = () => {
    setIsDBASChartVisible(!isDBASChartVisible);
  };
  //#endregion

  //#region Mock Data for INFT2100 grades
  // Course 2: INFT2100-1234 (Mock Data)
  const inftCourseName = "INFT2100";
  const inftOfferingCode = "1243";
  const inftStudentGrades = {
    assignments: [
      { name: "Assignment 1", grade: 0.33 },
      { name: "Assignment 2", grade: 0.90 },
      { name: "Assignment 3", grade: 0.92 },
    ],
    labs: [
      { name: "Lab 1", grade: 1.0 },
      { name: "Lab 2", grade: 0.95 },
      { name: "Lab 3", grade: 0.88 },
      { name: "Lab 4", grade: 1.0 },
      { name: "Lab 5", grade: 0.9 },
    ],
  };

  const inftAssignmentWeight = 0.3; //30% weight for assignments
  const inftLabWeight = 0.02;  //2% weight for labs

  // Calculate INFT total grade
  const totalInftAssignmentGrade = inftStudentGrades.assignments.reduce((total, assignment) =>
    total + (assignment.grade !== null ? assignment.grade * inftAssignmentWeight : 0), 0);

  const totalInftLabGrade = inftStudentGrades.labs.reduce((total, lab) =>
    total + (lab.grade !== null ? lab.grade * inftLabWeight : 0), 0);

  const inftFinalGrade = (totalInftAssignmentGrade + totalInftLabGrade) * 100;

  // Prepare INFT data for charts
  const inftAssignmentChartData = inftStudentGrades.assignments.map(assignment => ({
    name: assignment.name,
    grade: assignment.grade !== null ? assignment.grade * 100 : 0,
  }));
  const inftLabChartData = inftStudentGrades.labs.map(lab => ({
    name: lab.name,
    grade: lab.grade !== null ? lab.grade * 100 : 0,
  }));

  const handleToggleINFTChart = () => {
    setIsINFTChartVisible(!isINFTChartVisible);
  };
  //#endregion
  
  //#region Mock Data for DBAS1200 Attendance
  // Attendance Data for Winter 2025 (Hardcoded for now)
  const dbasAttendanceRecords = [
    { date: "2025-01-06", present: true },
    { date: "2025-01-08", present: true },
    { date: "2025-01-09", present: true },
    { date: "2025-01-13", present: true },
    { date: "2025-01-15", present: false },
    { date: "2025-01-16", present: true },
    { date: "2025-01-20", present: true },
    { date: "2025-01-22", present: true },
    { date: "2025-01-23", present: true },
    { date: "2025-01-27", present: true },
    { date: "2025-01-29", present: true },
    { date: "2025-01-30", present: false },
    { date: "2025-02-03", present: true },
    { date: "2025-02-05", present: true },
    { date: "2025-02-06", present: true },
    { date: "2025-02-10", present: true },
    { date: "2025-02-12", present: true },
    { date: "2025-02-13", present: true },
    { date: "2025-02-17", present: false },
    { date: "2025-02-19", present: false },
    { date: "2025-02-20", present: true },
    { date: "2025-02-24", present: true },
    { date: "2025-02-26", present: false },
    { date: "2025-02-27", present: true },
    { date: "2025-03-03", present: true },
    { date: "2025-03-05", present: true },
    { date: "2025-03-06", present: false },
    { date: "2025-03-10", present: false },
    { date: "2025-03-12", present: true },
    { date: "2025-03-13", present: true },
    { date: "2025-03-17", present: true },
    { date: "2025-03-19", present: false },
    { date: "2025-03-20", present: false },
    { date: "2025-03-24", present: true },
    { date: "2025-03-26", present: true },
    { date: "2025-03-27", present: true },
    { date: "2025-03-31", present: true },
    { date: "2025-04-02", present: true },
    { date: "2025-04-03", present: true },
    { date: "2025-04-07", present: false },
    { date: "2025-04-09", present: true },
    { date: "2025-04-10", present: true },
    { date: "2025-04-14", present: false },
    { date: "2025-04-16", present: false },
  ];

  const currentDate = new Date(); // Use current date for filtering
  const filteredDBASAttendanceRecords = dbasAttendanceRecords.map(record => {
    const recordDate = new Date(record.date);
    return { ...record, present: recordDate > currentDate ? null : record.present };
  });

  // Calculate attendance summary
  const totalDBASClasses = filteredDBASAttendanceRecords.length; // Updated variable name
  const dbasClassesAttended = filteredDBASAttendanceRecords.filter(record => record.present === true).length; // Updated variable name
  const dbasAttendancePercentage = totalDBASClasses > 0 ? (dbasClassesAttended / totalDBASClasses) * 100 : 0;

  // Prepare data for attendance chart (group by week, Sunday to Saturday)
  const dbasWeeklyAttendance = filteredDBASAttendanceRecords.reduce((acc, record) => { // Updated variable name
    const recordDate = new Date(record.date);
    const sundayOfWeek = getSundayOfWeek(recordDate);
    const weekKey = sundayOfWeek.toISOString().split('T')[0];
    const saturdayOfWeek = new Date(sundayOfWeek);
    saturdayOfWeek.setDate(saturdayOfWeek.getDate() + 6);
    const weekRange = `${getMonthName(sundayOfWeek.getMonth())} ${sundayOfWeek.getDate()} - ${getMonthName(saturdayOfWeek.getMonth())} ${saturdayOfWeek.getDate()}`;

    if (!acc[weekKey]) {
      acc[weekKey] = {
        present: 0,
        total: 0,
        weekRange: weekRange,
        hasData: false,
        absentDates: [],
      };
    }
    acc[weekKey].total++;
    if (record.present === true) {
      acc[weekKey].present++;
      acc[weekKey].hasData = true;
    } else if (record.present === false) {
      acc[weekKey].hasData = true;
      acc[weekKey].absentDates.push(record.date);
    }
    return acc;
  }, {});

  const dbasAttendanceChartData = Object.values(dbasWeeklyAttendance).map(weekData => ({ // Updated variable name
    weekRange: weekData.weekRange,
    percentage: weekData.total > 0 ? (weekData.present / weekData.total) * 100 : 0,
    hasData: weekData.hasData,
    absentDates: weekData.absentDates,
  }));

  const handleToggleDBASAttendance = () => {
    setIsDBASAttendanceVisible(!isDBASAttendanceVisible);
  };
  //#endregion

  //#region Mock Data for INFT2100 Attendance
  // INFT2100 Attendance Records - Winter 2025
  const inftAttendanceRecords = [
    { date: "2025-01-08", present: true },
    { date: "2025-01-10", present: true },
    { date: "2025-01-15", present: true },
    { date: "2025-01-17", present: false },
    { date: "2025-01-22", present: true },
    { date: "2025-01-24", present: true },
    { date: "2025-01-29", present: false },
    { date: "2025-01-31", present: true },
    { date: "2025-02-05", present: true },
    { date: "2025-02-07", present: true },
    { date: "2025-02-12", present: false },
    { date: "2025-02-14", present: false },
    { date: "2025-02-19", present: true },
    { date: "2025-02-21", present: true },
    { date: "2025-02-26", present: true },
    { date: "2025-02-28", present: false },
    { date: "2025-03-05", present: false },
    { date: "2025-03-07", present: true },
    { date: "2025-03-12", present: true },
    { date: "2025-03-14", present: true },
    { date: "2025-03-19", present: false },
    { date: "2025-03-21", present: false },
    { date: "2025-03-26", present: true },
    { date: "2025-03-28", present: true },
    { date: "2025-04-02", present: false },
    { date: "2025-04-04", present: true },
    { date: "2025-04-09", present: true },
    { date: "2025-04-11", present: false },
    { date: "2025-04-16", present: true },
  ];

  const filteredINFTAttendanceRecords = inftAttendanceRecords.map(record => { // Corrected line
    const recordDate = new Date(record.date);
    return { ...record, present: recordDate > currentDate ? null : record.present };
  });

  // Calculate attendance summary
  const totalINFTClasses = filteredINFTAttendanceRecords.length;
  const inftClassesAttended = filteredINFTAttendanceRecords.filter(record => record.present === true).length;
  const inftAttendancePercentage = totalINFTClasses > 0 ? (inftClassesAttended / totalINFTClasses) * 100 : 0;

  // Prepare data for attendance chart (group by week, Sunday to Saturday)
  const inftWeeklyAttendance = filteredINFTAttendanceRecords.reduce((acc, record) => { // Corrected line
    const recordDate = new Date(record.date);
    const sundayOfWeek = getSundayOfWeek(recordDate);
    const weekKey = sundayOfWeek.toISOString().split('T')[0];
    const saturdayOfWeek = new Date(sundayOfWeek);
    saturdayOfWeek.setDate(saturdayOfWeek.getDate() + 6);
    const weekRange = `${getMonthName(sundayOfWeek.getMonth())} ${sundayOfWeek.getDate()} - ${getMonthName(saturdayOfWeek.getMonth())} ${saturdayOfWeek.getDate()}`;

    if (!acc[weekKey]) {
      acc[weekKey] = {
        present: 0,
        total: 0,
        weekRange: weekRange,
        hasData: false,
        absentDates: [],
      };
    }
    acc[weekKey].total++;
    if (record.present === true) {
      acc[weekKey].present++;
      acc[weekKey].hasData = true;
    } else if (record.present === false) {
      acc[weekKey].hasData = true;
      acc[weekKey].absentDates.push(record.date);
    }
    return acc;
  }, {});

  const inftAttendanceChartData = Object.values(inftWeeklyAttendance).map(weekData => ({
    weekRange: weekData.weekRange,
    percentage: weekData.total > 0 ? (weekData.present / weekData.total) * 100 : 0,
    hasData: weekData.hasData,
    absentDates: weekData.absentDates,
  }));

  const handleToggleInftAttendance = () => {
    setIsInftAttendanceVisible(!isInftAttendanceVisible);
  };

  //#endregion

  //#region Combined Attendance chart for summary tab
  // Get all unique week keys from both attendance objects
  const allWeeks = [...new Set([...Object.keys(dbasWeeklyAttendance), ...Object.keys(inftWeeklyAttendance)])].sort();

  const finalCombinedAttendanceData = allWeeks.map(weekKey => {
    const dbasData = dbasWeeklyAttendance[weekKey];
    const inftData = inftWeeklyAttendance[weekKey];
    let weekRange;
    let dbasPercentage = 0;
    let inftPercentage = 0;
    let dbasAbsentDates = [];
    let inftAbsentDates = [];

    // Try to get the week range from either DBAS or INFT data
    if (dbasData?.weekRange) {
      weekRange = dbasData.weekRange;
    } else if (inftData?.weekRange) {
      weekRange = inftData.weekRange;
    } else {
      weekRange = getWeekRangeFromKey(weekKey); // Fallback to generating if not in either
    }

    // Calculate DBAS percentage and get absent dates if data exists
    if (dbasData?.total > 0) {
      dbasPercentage = (dbasData.present / dbasData.total) * 100;
      dbasAbsentDates = dbasData.absentDates || [];
    }

    // Calculate INFT percentage and get absent dates if data exists
    if (inftData?.total > 0) {
      inftPercentage = (inftData.present / inftData.total) * 100;
      inftAbsentDates = inftData.absentDates || [];
    }

    return {
      weekRange: weekRange,
      DBAS: dbasPercentage,
      INFT: inftPercentage,
      DBASAbsentDates: dbasAbsentDates,
      INFTAbsentDates: inftAbsentDates,
    };
  });

  console.log("DBAS Weekly Attendance:", dbasWeeklyAttendance);
  console.log("INFT Weekly Attendance:", inftWeeklyAttendance);
  console.log("Final Combined Attendance Data:", finalCombinedAttendanceData);

  function getWeekRangeFromKey(weekKey) {
    const date = new Date(weekKey);
    const sunday = new Date(date);
    const saturday = new Date(date);
    const day = sunday.getDay();
    sunday.setDate(sunday.getDate() - day);
    saturday.setDate(saturday.getDate() + (6 - day));
    return `${getMonthName(sunday.getMonth())} ${sunday.getDate()} - ${getMonthName(saturday.getMonth())} ${saturday.getDate()}`;
  }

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

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">
          {studentData.first_name} {studentData.last_name}
        </h1>
        <p className="mb-2">
          <strong>Student ID:</strong> {studentData.org_defined_id}
        </p>


        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            className={`px-4 py-2 hover:bg-gray-200 ${activeTab === 'dbas1200' ? 'border-b-2 border-blue-500 font-semibold' : 'text-gray-500'}`}
            onClick={() => handleTabClick('dbas1200')}
          >
            DBAS1200
          </button>
          <button
            className={`px-4 py-2 hover:bg-gray-200 ${activeTab === 'inft2100' ? 'border-b-2 border-blue-500 font-semibold' : 'text-gray-500'}`}
            onClick={() => handleTabClick('inft2100')}
          >
            INFT2100
          </button>
          <button
            className={`px-4 py-2 hover:bg-gray-200 ${activeTab === 'summary' ? 'border-b-2 border-blue-500 font-semibold' : 'text-gray-500'}`}
            onClick={() => handleTabClick('summary')}
          >
            Summary
          </button>
        </div>


        {/* Tab Content for DBAS1200 */}
        {activeTab === 'dbas1200' && (
          <div className="mt-4">
            <div
              className={`bg-gray-100 p-4 rounded cursor-pointer mb-4 ${
                isDBASChartVisible ? '' : (dbasFinalGrade < 60
                  ? 'bg-red-500/50'
                  : dbasFinalGrade >= 60 && dbasFinalGrade <= 75
                  ? 'bg-orange-500/50'
                  : '')
              }`}
              onClick={handleToggleDBASChart}
            >
              <h2 className="text-xl font-semibold">
                Grades for {dbasCourseName}-{dbasOfferingCode}
              </h2>
            </div>

            {isDBASChartVisible && (
              <div className="mt-5 mb-5">
                <h2 className="text-xl font-semibold">Total Grade for {dbasCourseName}</h2>
                <p className="text-lg">{dbasFinalGrade.toFixed(2)}%</p>
              </div>
            )}

            {isDBASChartVisible && (
              <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Assignment Grades</h3>
                  <BarChart width={500} height={300} data={dbasAssignmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} unit="%" />
                    <Tooltip />
                    <Bar dataKey="grade" fill="#8884d8" />
                  </BarChart>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Quiz Grades</h3>
                  <BarChart width={500} height={300} data={dbasQuizChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} unit="%" />
                    <Tooltip />
                    <Bar dataKey="grade" fill="#82ca9d" />
                  </BarChart>
                </div>
              </div>
            )}

            {isDBASChartVisible && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-semibold mb-2">Assignments</h2>
                  <div className="grid grid-cols-2 gap-2">
                    <span className="font-bold">Name</span>
                    <span className="font-bold">Grade</span>
                    {dbasStudentGrades.assignments.map((assignment, index) => (
                      <React.Fragment key={`dbas-assignment-${index}`}>
                        <span>{assignment.name}</span>
                        <span>{assignment.grade !== null ? `${(assignment.grade * 100).toFixed(0)}%` : 'Not Graded'}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-semibold mb-2">Quizzes</h2>
                  <div className="grid grid-cols-2 gap-2">
                    <span className="font-bold">Name</span>
                    <span className="font-bold">Grade</span>
                    {dbasStudentGrades.quizzes.map((quiz, index) => (
                      <React.Fragment key={`dbas-quiz-${index}`}>
                        <span>{quiz.name}</span>
                        <span>{quiz.grade !== null ? `${(quiz.grade * 100).toFixed(0)}%` : 'Not Graded'}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Attendance Section */}
            <div
              className={`bg-gray-100 p-4 rounded cursor-pointer mt-4 ${
                isDBASAttendanceVisible ? '' : ''
              }`}
              onClick={handleToggleDBASAttendance}
            >
              <h2 className="text-xl font-semibold">Attendance</h2>
            </div>

            {isDBASAttendanceVisible && filteredDBASAttendanceRecords.length > 0 && (
              <div className="mt-4 mb-4">
                <h3 className="text-lg font-semibold mb-2">Weekly Attendance</h3>
                <LineChart width={1500} height={300} data={dbasAttendanceChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="weekRange" />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="percentage" stroke="#82ca9d" strokeWidth={2} dot={true} />
                </LineChart>
                <p className="mt-2">
                  <strong>Overall Attendance:</strong> {dbasAttendancePercentage.toFixed(2)}% ({dbasClassesAttended} / {totalDBASClasses} classes)
                </p>
              </div>
            )}
            {isDBASAttendanceVisible && filteredDBASAttendanceRecords.length === 0 && (
              <p className="mt-4 text-lg font-semibold">No attendance data available.</p>
            )}
          </div>
        )}

        {/* Tab Content for INFT2100 */}
        {activeTab === 'inft2100' && (
          <div className="mt-4">
            {/* Grades for INFT2100-1234 */}
            <div
              className={`bg-gray-100 p-4 rounded cursor-pointer mb-4 ${
                inftFinalGrade < 60
                  ? 'bg-red-500/50'
                  : inftFinalGrade >= 60 && inftFinalGrade <= 75
                  ? 'bg-orange-500/50'
                  : ''
              }`}
              onClick={handleToggleINFTChart}
            >
              <h2 className="text-xl font-semibold">
                Grades for {inftCourseName}-{inftOfferingCode}
              </h2>
            </div>

            {isINFTChartVisible && (
              <div className="mt-5 mb-5">
                <h2 className="text-xl font-semibold">Total Grade for {inftCourseName}</h2>
                <p className="text-lg">{inftFinalGrade.toFixed(2)}%</p>
              </div>
            )}

            {isINFTChartVisible && (
              <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Assignment Grades</h3>
                  <BarChart width={500} height={300} data={inftAssignmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} unit="%" />
                    <Tooltip />
                    <Bar dataKey="grade" fill="#8884d8" />
                  </BarChart>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Lab Grades</h3>
                  <BarChart width={500} height={300} data={inftLabChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} unit="%" />
                    <Tooltip />
                    <Bar dataKey="grade" fill="#a8dadc" />
                  </BarChart>
                </div>
              </div>
            )}

            {isINFTChartVisible && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-semibold mb-2">Assignments</h2>
                  <div className="grid grid-cols-2 gap-2">
                    <span className="font-bold">Name</span>
                    <span className="font-bold">Grade</span>
                    {inftStudentGrades.assignments.map((assignment, index) => (
                      <React.Fragment key={`inft-assignment-${index}`}>
                        <span>{assignment.name}</span>
                        <span>{assignment.grade !== null ? `${(assignment.grade * 100).toFixed(0)}%` : 'Not Graded'}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-semibold mb-2">Labs</h2>
                  <div className="grid grid-cols-2 gap-2">
                    <span className="font-bold">Name</span>
                    <span className="font-bold">Grade</span>
                    {inftStudentGrades.labs.map((lab, index) => (
                      <React.Fragment key={`inft-lab-${index}`}>
                        <span>{lab.name}</span>
                        <span>{lab.grade !== null ? `${(lab.grade * 100).toFixed(0)}%` : 'Not Graded'}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Attendance Section */}
            <div
              className={`bg-gray-100 p-4 rounded cursor-pointer mt-4 ${
                isInftAttendanceVisible ? '' : ''
              }`}
              onClick={handleToggleInftAttendance}
            >
              <h2 className="text-xl font-semibold">Attendance</h2>
            </div>

            {isInftAttendanceVisible && filteredINFTAttendanceRecords.length > 0 && (
              <div className="mt-4 mb-4">
                <h3 className="text-lg font-semibold mb-2">Weekly Attendance</h3>
                <LineChart width={1500} height={300} data={inftAttendanceChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="weekRange" />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="percentage" stroke="#82ca9d" strokeWidth={2} dot={true} />
                </LineChart>
                <p className="mt-2">
                  <strong>Overall Attendance:</strong> {inftAttendancePercentage.toFixed(2)}% ({inftClassesAttended} / {totalINFTClasses} classes)
                </p>
              </div>
            )}
            {isInftAttendanceVisible && filteredINFTAttendanceRecords.length === 0 && (
              <p className="mt-4 text-lg font-semibold">No attendance data available.</p>
            )}
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="mt-4">
            <div className="flex gap-40 items-center mb-4">
              <h2 className="text-xl font-semibold">Course Grade Summary</h2>
              <h2 className="text-xl font-semibold">Final Grade Comparison</h2>
            </div>

            <div className="gap-40 flex items-start">
              <div className="static mr-8">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold">{dbasCourseName} - {dbasOfferingCode}</h3>
                  <p className="text-lg">Total Grade: {dbasFinalGrade.toFixed(2)}%</p>
                </div>

                <div className="mb-4">
                  <h3 className="text-lg font-semibold">{inftCourseName} - {inftOfferingCode}</h3>
                  <p className="text-lg">Total Grade: {inftFinalGrade.toFixed(2)}%</p>
                </div>
              </div>

              <div className="">
                <BarChart width={400} height={200} data={[
                  { name: dbasCourseName, grade: dbasFinalGrade },
                  { name: inftCourseName, grade: inftFinalGrade },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip />
                  <Bar dataKey="grade" fill="#8884d8" />
                </BarChart>
              </div>
            </div>
            {/* Combined Attendance Chart */}
            <div>
              <h2 className="text-xl font-semibold mb-2">Attendance Comparison</h2>
              {finalCombinedAttendanceData.length > 0 ? (
                <LineChart width={1500} height={300} data={finalCombinedAttendanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="weekRange" />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} />
                  <Line type="monotone" dataKey="DBAS" stroke="#82ca9d" strokeWidth={2} dot={true} name={dbasCourseName} />
                  <Line type="monotone" dataKey="INFT" stroke="#8884d8" strokeWidth={2} dot={true} name={inftCourseName} />
                </LineChart>
              ) : (
                <p className="mt-4 text-lg font-semibold">No attendance data available.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
