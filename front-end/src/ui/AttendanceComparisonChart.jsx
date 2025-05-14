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

const AttendanceComparisonChart = ({ enrolledCourses }) => {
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

    // Define colors for each status dot
    const getDotColor = (statusCode) => {
        switch (statusCode) {
            case 'P': return '#4CAF50'; // Green for Present
            case 'L': return '#fca903'; // Orange for Late
            case 'A': return '#F44336'; // Red for Absent
            case 'AA': return '#006cff'; // Blue for AA
            case 'CC': return '#006cff'; // Blue for CC
            case 'SD': return '#006cff'; // Blue for SD
            default: return '#9E9E9E'; // Grey for unknown
        }
    };

    //colors for different course lines in the chart
    const lineColors = [
        '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088FE'
    ];

    // Initialize all lines as visible by default
    const [lineVisibility, setLineVisibility] = useState(() => {
        const initialVisibility = {};
        enrolledCourses.forEach(enrollment => {
            const courseName = enrollment.Course_offering?.Course?.course_name || `Course ${enrollment.course_offering_code}`;
            initialVisibility[courseName] = true; //true means visible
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

    //Process data for multi-line chart
    const chartDataMap = new Map();

    enrolledCourses.forEach(enrollment => {
        const courseName = enrollment.Course_offering?.Course?.course_name || `Course ${enrollment.course_offering_code}`;
        const sortedAttendance = [...(enrollment.Attendance_Item || [])].sort((a, b) =>
            new Date(a.date_added) - new Date(b.date_added)
        );

        sortedAttendance.forEach((item, index) => {
            const sessionIndex = index + 1;
            const statusValue = getStatusValue(item.Attendance_Status?.status_code);

            if (statusValue !== null) {
                if (!chartDataMap.has(sessionIndex)) {
                    chartDataMap.set(sessionIndex, { sessionIndex });
                }
                const currentSessionData = chartDataMap.get(sessionIndex);
                currentSessionData[courseName] = statusValue;
                currentSessionData[`${courseName}_statusCode`] = item.Attendance_Status?.status_code;
            }
        });
    });

    const chartData = Array.from(chartDataMap.values()).sort((a, b) => a.sessionIndex - b.sessionIndex);

    if (!chartData || chartData.length === 0) {
        return <p className="text-center text-gray-500">No relevant attendance data available to display a trend comparison.</p>;
    }

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-tooltip" style={{ backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
                    <p className="label font-bold mb-1">{`Session: ${label}`}</p>
                    {payload.map((entry, index) => {
                        //only show items that are currently visible on the chart
                        if (lineVisibility[entry.name]) { //check visibility state for the current entry
                            const statusCode = entry.payload[`${entry.name}_statusCode`];
                            return (
                                <p key={`item-${index}`} style={{ color: entry.stroke || '#000' }}>
                                    {entry.name}: <span className="font-semibold">{entry.value === 2 ? 'Present' : entry.value === 1 ? 'Late' : entry.value === 0 ? 'Absent' : 'N/A'}</span>
                                </p>
                            );
                        }
                        return null; //dont render tooltip entry for hidden lines
                    })}
                </div>
            );
        }
        return null;
    };

    //Custom Dot component to hide dots for invisible lines
    const CustomDot = (props) => {
        const { cx, cy, stroke, key, payload, dataKey } = props;
        //get the original status code for the course associated with this dot
        const statusCode = payload[`${dataKey}_statusCode`];
        const dotColor = getDotColor(statusCode);

        if (lineVisibility[dataKey]) { //only render dot if line is visible
            return (
                <circle key={key} cx={cx} cy={cy} r={5} fill={dotColor} stroke={stroke} strokeWidth={1} />
            );
        }
        return null;
    };


    let colorIndex = 0; //reset color index for consistent mapping

    return (
        <div className="attendance-trend-chart-container w-full h-[450px]">
            <h4 className="text-md font-semibold mb-2 text-center">Attendance Trend Comparison</h4>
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
                    <XAxis dataKey="sessionIndex" angle={-45} textAnchor="end" interval={0} height={80} label={{ value: 'Session Number', position: 'insideBottom', offset: -10 }} />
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
                        wrapperStyle={{ paddingBottom: '10px' }}
                        onClick={handleLegendClick}
                    />

                    {enrolledCourses.map(enrollment => {
                        const courseName = enrollment.Course_offering?.Course?.course_name || `Course ${enrollment.course_offering_code}`;
                        const strokeColor = lineColors[colorIndex % lineColors.length];
                        colorIndex++;

                        return (
                            <Line
                                key={courseName}
                                type="linear"
                                dataKey={courseName}
                                stroke={strokeColor}
                                strokeWidth={2}
                                hide={!lineVisibility[courseName]} //Hide line based on state
                                dot={<CustomDot dataKey={courseName} />} //Pass CustomDot component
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

export default AttendanceComparisonChart;