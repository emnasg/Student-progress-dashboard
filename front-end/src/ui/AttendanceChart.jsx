import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine, //mark specific thresholds
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

//Add `isCourseLevel` prop to differentiate behavior
const AttendanceTrendChart = ({ attendanceItems, isCourseLevel = false }) => {
    let chartData;

    if (isCourseLevel) {
        //For course level, attendanceItems is `aggregatedBySession`
        //We expect data like: [{ name: 'Session 1', averageStatus: 1.5, date: '...' }]
        chartData = attendanceItems.filter(item => item.averageStatus !== null);
    } else {
        //For individual student, attendanceItems is raw Attendance_Item array
        //Sort by date (or session number if available and consistent)
        const sortedAttendance = [...attendanceItems].sort((a, b) =>
            new Date(a.date_added) - new Date(b.date_added)
        );

        const getStatusValue = (statusCode) => {
            switch (statusCode) {
                case 'A': return 0; //worst attendance
                case 'L': return 1; //late
                case 'P': return 2; //best attendance
                case 'AA': return 2; //assumed to be present
                case 'CC': return 2; //assumed to be present
                case 'SD': return 2; //assumed to be present
                default: return -1; //every other status is not being shown
            }
        };

        chartData = sortedAttendance
            .filter(item => ['P', 'L', 'A', 'AA', 'SD', 'CC'].includes(item.Attendance_Status?.status_code))
            .map(item => ({
                name: item.session_name,
                statusValue: getStatusValue(item.Attendance_Status?.status_code),
                statusCode: item.Attendance_Status?.status_code
            }));
    }


    if (!chartData || chartData.length === 0) {
        return <p className="text-center text-gray-500">No relevant attendance data to display a trend.</p>;
    }

    //Define colors for each status (for individual student dots)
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

    //Custom Tooltip to show status code instead of just the number
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            // If course level, show average status
            if (isCourseLevel) {
                const average = payload[0].payload.averageStatus;
                let statusText = 'N/A';
                if (average !== null) {
                    if (average >= 1.75) statusText = 'Mostly Present';
                    else if (average >= 0.75) statusText = 'Mixed/Some Late';
                    else statusText = 'Mostly Absent';
                }
                return (
                    <div className="custom-tooltip" style={{ backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc' }}>
                        <p className="label">{`Session: ${label}`}</p>
                        <p className="intro">{`Average Status: ${average !== null ? average.toFixed(2) : 'N/A'} (${statusText})`}</p>
                    </div>
                );
            } else {
                //For individual student, show specific status
                const status = payload[0].payload.statusCode;
                return (
                    <div className="custom-tooltip" style={{ backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc' }}>
                        <p className="label">{`Session: ${label}`}</p>
                        <p className="intro">{`Status: ${status === 'P' ? 'Present' : status === 'L' ? 'Late' : status === 'A' ? 'Absent' : status === 'AA' ? 'Authorized Absence' : status === 'CC' ? 'Class Canceled' : status === 'SD' ? 'Storm Day' : 'Unknown'}`}</p>
                    </div>
                );
            }
        }
        return null;
    };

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
                    <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} height={80} />
                    <YAxis
                        domain={[-0.5, 2.5]} //domain to comfortably fit 0, 1, 2
                        ticks={[0, 1, 2]} //only these values are shown on Y-axis
                        tickFormatter={(value) => { //format Y-axis ticks to show status text
                            switch (value) {
                                case 0: return 'Absent';
                                case 1: return 'Late';
                                case 2: return 'Present';
                                default: return ''; //For average values, it might not be an exact 0, 1, or 2
                            }
                        }}
                        label={{ value: 'Attendance Status', angle: -90, position: 'outerLeft', dx: -55 }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                        type="linear"
                        dataKey={isCourseLevel ? "averageStatus" : "statusValue"} //Use averageStatus for course level, statusValue for student
                        stroke="#00040a"
                        strokeWidth={2}
                        dot={isCourseLevel ? false : (props) => { //Only show colored dots for individual student
                            const { cx, cy, stroke, key, payload } = props;
                            const dotColor = getDotColor(payload.statusCode);
                            return (
                                <circle key={key} cx={cx} cy={cy} r={5} fill={dotColor} stroke={stroke} strokeWidth={1} />
                            );
                        }}
                    />
                    {/* Reference lines */}
                    <ReferenceLine y={0.0} stroke="red" strokeDasharray="8" />
                    <ReferenceLine y={1.0} stroke="#fca903" strokeDasharray="8 8" />
                    <ReferenceLine y={2.0} stroke="green" strokeDasharray="8 8" />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default AttendanceTrendChart;