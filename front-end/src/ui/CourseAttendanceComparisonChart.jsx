import React, { useState } from 'react';
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';

// Renamed and adapted to compare attendance of multiple students within one course
const CourseStudentAttendanceComparisonChart = ({ studentEnrollmentsInCourse }) => {
    // Define values for attendance statuses
    const getStatusValue = (statusCode) => {
        switch (statusCode) {
            case 'A': return 0; // Absent
            case 'L': return 1; // Late
            case 'P': return 2; // Present
            case 'AA': return 2; // Assumed to be present
            case 'CC': return 2; // Assumed to be present
            case 'SD': return 2; // Assumed to be present
            default: return null;
        }
    };

    //colors for each status dot
    const getDotColor = (statusCode) => {
        switch (statusCode) {
            case 'P': return '#4CAF50'; //Green for Present
            case 'L': return '#fca903'; //Orange for Late
            case 'A': return '#F44336'; //Red for Absent
            case 'AA': return '#006cff'; //Blue for AA
            case 'CC': return '#006cff'; //Blue for CC
            case 'SD': return '#006cff'; //Blue for SD
            default: return '#9E9E9E'; //Grey for unknown
        }
    };

    // Line colors for different students
    const lineColors = [
        '#FF6347', '#4682B4', '#32CD32', '#9370DB', '#FFD700', '#20B2AA', '#BA55D3', '#8A2BE2', '#00CED1', '#FF4500',
        '#6A5ACD', '#8B008B', '#00BFFF', '#B22222', '#CD5C5C', '#5F9EA0', '#DAA520', '#7FFF00', '#D8BFD8', '#FF8C00',
        '#8B4513', '#A0522D', '#2E8B57', '#9ACD32', '#8FBC8F', '#48D1CC', '#C71585', '#D2691E', '#6B8E23', '#40E0D0'
    ];

    //Initialize all lines as visible by default
    const [lineVisibility, setLineVisibility] = useState(() => {
        const initialVisibility = {};
        studentEnrollmentsInCourse.forEach(enrollment => {
            const studentFullName = `${enrollment.Student?.first_name} ${enrollment.Student?.last_name}`;
            initialVisibility[studentFullName] = false; // true means visible
        });
        return initialVisibility;
    });

    //Handler for legend item click
    const handleLegendClick = (dataKey) => {
        setLineVisibility(prevState => ({
            ...prevState,
            [dataKey.dataKey]: !prevState[dataKey.dataKey] //toggle visibility
        }));
    };

    //Process data for multi-line chart (each line is a student)
    const chartDataMap = new Map(); //Key: session index, Value: object with student attendance values

    //Keep track of all unique session names and their chronological order
    const sessionOrder = new Map(); //Key: date_added, Value: sessionName

    studentEnrollmentsInCourse.forEach(enrollment => {
        const studentFullName = `${enrollment.Student?.first_name} ${enrollment.Student?.last_name}`;
        const studentAttendanceItems = [...(enrollment.Attendance_Item || [])];

        //First, build a map of session dates to session names to ensure consistent x-axis
        studentAttendanceItems.forEach(item => {
            if (!sessionOrder.has(item.date_added)) { //Assuming date_added is consistent per session for all students
                sessionOrder.set(item.date_added, item.session_name);
            }
        });
    });

    //Sort session dates chronologically to establish the x-axis order
    const sortedSessionDates = Array.from(sessionOrder.keys()).sort((a, b) => new Date(a) - new Date(b));

    //Now, populate chartData based on the sorted sessions
    sortedSessionDates.forEach((date, index) => {
        const sessionName = sessionOrder.get(date);
        chartDataMap.set(sessionName, { name: sessionName }); //Use session name as 'name' for XAxis
    });


    studentEnrollmentsInCourse.forEach(enrollment => {
        const studentFullName = `${enrollment.Student?.first_name} ${enrollment.Student?.last_name}`;
        const studentAttendanceItems = enrollment.Attendance_Item || [];

        studentAttendanceItems.forEach(item => {
            const sessionName = item.session_name;
            const statusValue = getStatusValue(item.Attendance_Status?.status_code);

            if (statusValue !== null && chartDataMap.has(sessionName)) {
                const currentSessionData = chartDataMap.get(sessionName);
                currentSessionData[studentFullName] = statusValue;
                currentSessionData[`${studentFullName}_statusCode`] = item.Attendance_Status?.status_code;
            }
        });
    });

    const chartData = Array.from(chartDataMap.values());

    if (!chartData || chartData.length === 0) {
        return <p className="text-center text-gray-500">No attendance data available to compare.</p>;
    }

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-tooltip" style={{ backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
                    <p className="label font-bold mb-1">{`Session: ${label}`}</p>
                    {payload.map((entry, index) => {
                        if (lineVisibility[entry.name]) {
                            const statusCode = entry.payload[`${entry.name}_statusCode`];
                            const statusText = entry.value === 2 ? 'Present' : entry.value === 1 ? 'Late' : entry.value === 0 ? 'Absent' : 'N/A';
                            return (
                                <p key={`item-${index}`} style={{ color: entry.stroke || '#000' }}>
                                    {entry.name}: <span className="font-semibold">{statusText}</span>
                                </p>
                            );
                        }
                        return null;
                    })}
                </div>
            );
        }
        return null;
    };

    //Custom Dot component to hide dots for invisible lines and color them by actual status
    const CustomDot = (props) => {
        const { cx, cy, stroke, key, payload, dataKey } = props;
        const statusCode = payload[`${dataKey}_statusCode`];
        const dotColor = getDotColor(statusCode);

        if (lineVisibility[dataKey]) {
            return (
                <circle key={key} cx={cx} cy={cy} r={5} fill={dotColor} stroke={stroke} strokeWidth={1} />
            );
        }
        return null;
    };

    let colorIndex = 0; //Reset color index for consistent mapping

    return (
        <div className="attendance-trend-chart-container w-full h-[450px]">
            <ResponsiveContainer>
                <LineChart
                    data={chartData}
                    margin={{
                        top: 20,
                        right: 30,
                        left: 30,
                        bottom: 50,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} height={80} label={{ value: 'Session Name', position: 'insideBottom', offset: -45 }} />
                    <YAxis
                        domain={[-0.5, 2.5]}
                        ticks={[0, 1, 2]}
                        tickFormatter={(value) => {
                            switch (value) {
                                case 0: return 'Absent';
                                case 1: return 'Late';
                                case 2: return 'Present';
                                default: return '';
                            }
                        }}
                        label={{ value: 'Attendance Status', angle: -90, position: 'outerLeft', dx: -55 }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                        verticalAlign="top"
                        height={36}
                        wrapperStyle={{ paddingBottom: '120px' }}
                        onClick={handleLegendClick}
                    />

                    {studentEnrollmentsInCourse.map(enrollment => {
                        const studentFullName = `${enrollment.Student?.first_name} ${enrollment.Student?.last_name}`;
                        const strokeColor = lineColors[colorIndex % lineColors.length];
                        colorIndex++;

                        return (
                            <Line
                                key={studentFullName}
                                type="linear"
                                dataKey={studentFullName}
                                stroke={strokeColor}
                                strokeWidth={2}
                                hide={!lineVisibility[studentFullName]} //Hide line based on state
                                dot={<CustomDot dataKey={studentFullName} />} //Pass CustomDot component
                                connectNulls={true}
                            />
                        );
                    })}

                    <ReferenceLine y={0.0} stroke="red" strokeDasharray="8" />
                    <ReferenceLine y={1.0} stroke="#fca903" strokeDasharray="8 8" />
                    <ReferenceLine y={2.0} stroke="green" strokeDasharray="8 8" />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default CourseStudentAttendanceComparisonChart;