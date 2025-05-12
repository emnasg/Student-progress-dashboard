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

const AttendanceTrendChart = ({ attendanceItems }) => {
  // 1. Sort attendance items by date (or session number if available and consistent)
  // Assuming 'date_added' on Attendance_Item represents the session date for ordering.
  //might need to adjust this if you have a specific 'session_date' field.
  const sortedAttendance = [...attendanceItems].sort((a, b) =>
    new Date(a.date_added) - new Date(b.date_added)
  );

  //'P' = 2, 'L' = 1, 'A' = 0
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

  // Define colors for each status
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

  const chartData = sortedAttendance
    .filter(item => ['P', 'L', 'A', 'AA', 'SD', 'CC'].includes(item.Attendance_Status?.status_code))
    .map(item => ({
      name: item.session_name,
      statusValue: getStatusValue(item.Attendance_Status?.status_code),
      statusCode: item.Attendance_Status?.status_code
    }));

  if (!chartData || chartData.length === 0) {
    return <p>No relevant attendance data to display a trend.</p>;
  }

  //Custom Tooltip to show status code instead of just the number
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const status = payload[0].payload.statusCode;
      return (
        <div className="custom-tooltip" style={{ backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc' }}>
          <p className="label">{`Session: ${label}`}</p>
          <p className="intro">{`Status: ${status === 'P' ? 'Present' : status === 'L' ? 'Late' : status === 'A' ? 'Absent' : status === 'AA' ? 'Authorized Absence' : status === 'CC' ? 'Course Canceled' : status === 'SD' ? 'Storm Day' : 'Unknown'}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="attendance-trend-chart-container w-full h-[450px]">
      <h4 className="text-md font-semibold mb-2 text-center">Attendance Trend</h4>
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
                default: return '';
              }
            }}
            label={{ value: 'Attendance Status', angle: -90, position: 'outerLeft', dx: -55 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="linear"
            dataKey="statusValue"
            stroke="#00040a"
            strokeWidth={2}
            dot={(props) => {
              const { cx, cy, stroke, key, payload } = props;
              const dotColor = getDotColor(payload.statusCode);
              return (
                <circle key={key} cx={cx} cy={cy} r={5} fill={dotColor} stroke={stroke} strokeWidth={1} />
              );
            }}
          />
          {/* reference lines */}
          <ReferenceLine y={0.0}  stroke="red" strokeDasharray=" 8" />
          <ReferenceLine y={1.0}  stroke="#fca903" strokeDasharray="8 8" />
          <ReferenceLine y={2.0}  stroke="green" strokeDasharray="8 8" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AttendanceTrendChart;