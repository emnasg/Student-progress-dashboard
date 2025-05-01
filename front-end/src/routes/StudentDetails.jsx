import React, { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import Navbar from "../ui/NavBar";

export default function StudentDetails() {
  const { id } = useParams();
  const location = useLocation();
  const studentData = location.state?.studentData;
  const [activeTab, setActiveTab] = useState('DBAS1200');
  const [isDBASChartVisible, setIsDBASChartVisible] = useState(false);
  const [isINFTChartVisible, setIsINFTChartVisible] = useState(false);
  //const [isAttendanceVisible, setIsAttendanceVisible] = useState(false);

  
  console.log("Location object in StudentDetails:", location);
  console.log("Student Data: ", studentData);
  console.log("Student ID from URL: ", id);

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

  const handleToggleDBASChart = () => {
    setIsDBASChartVisible(!isDBASChartVisible);
  };

  const handleToggleINFTChart = () => {
    setIsINFTChartVisible(!isINFTChartVisible);
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    setIsDBASChartVisible(false);
    setIsINFTChartVisible(false);
  }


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
                dbasFinalGrade < 60
                  ? 'bg-red-500/50'
                  : dbasFinalGrade >= 60 && dbasFinalGrade <= 75
                  ? 'bg-orange-500/50'
                  : ''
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
          </div>
        )}
      </div>
    </>
  );
}
