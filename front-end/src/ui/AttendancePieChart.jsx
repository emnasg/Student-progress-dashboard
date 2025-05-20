import React from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = {
    'Absent': '#F44336', //Red
    'Present': '#4CAF50', //Green
    'Late': '#fca903', //Orange
    'Other': '#006cff', //Blue (for SD, AA, CC, etc.)
    'Not Entered': '#9E9E9E', // Grey
};

const AttendancePieChart = ({ attendanceItems = [] }) => {
    //Process attendance data
    const data = attendanceItems.reduce((acc, item) => {
        const statusCode = item.Attendance_Status?.status_code;
        const attendanceDate = item.attendance_date ? new Date(item.attendance_date) : null;
        const today = new Date();
        today.setHours(0, 0, 0, 0); //Normalize to start of day

        let category = 'Not Entered'; //Default for future dates or missing status

        if (statusCode) {
            switch (statusCode) {
                case 'A':
                    category = 'Absent';
                    break;
                case 'P':
                    category = 'Present';
                    break;
                case 'L':
                    category = 'Late';
                    break;
                default:
                    category = 'Other'; // SD, AA, CC
                    break;
            }
        } else if (attendanceDate && attendanceDate > today) {
            //If there's a date but no status and the date is in the future
            category = 'Not Entered';
        } else if (attendanceDate && attendanceDate <= today && !statusCode) {
            //If date is in the past/today and no status, it's also 'Not Entered' (or could be absent by default logic, but for this chart, 'Not Entered' is clearer)
            category = 'Not Entered';
        }

        const existingCategory = acc.find(d => d.name === category);

        if (existingCategory) {
            existingCategory.value += 1;
        } else {
            acc.push({ name: category, value: 1 });
        }
        return acc;
    }, []);

    //Filter out categories with zero value for display, unless all are zero
    const filteredData = data.filter(entry => entry.value > 0);

    //If all values are zero or no data, ensure all categories are shown with 0
    if (filteredData.length === 0 && attendanceItems.length > 0) {
        //This case would happen if all items are 'Not Entered' but haven't been processed
        //Re-process to ensure 'Not Entered' is caught even if statusCode is null
        const allCategoriesData = [
            { name: 'Absent', value: 0 },
            { name: 'Present', value: 0 },
            { name: 'Late', value: 0 },
            { name: 'Other', value: 0 },
            { name: 'Not Entered', value: 0 },
        ];
        
        attendanceItems.forEach(item => {
            const statusCode = item.Attendance_Status?.status_code;
            const attendanceDate = item.attendance_date ? new Date(item.attendance_date) : null;
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            let category = 'Not Entered'; 

            if (statusCode) {
                switch (statusCode) {
                    case 'A':
                        category = 'Absent';
                        break;
                    case 'P':
                        category = 'Present';
                        break;
                    case 'L':
                        category = 'Late';
                        break;
                    default:
                        category = 'Other'; // SD, AA, CC
                        break;
                }
            } else if (attendanceDate && attendanceDate <= today) {
                //If date is in the past/today and no status, it's 'Not Entered'
                category = 'Not Entered';
            } else if (!attendanceDate || attendanceDate > today) {
                //For future dates or genuinely unentered, categorize as 'Not Entered'
                category = 'Not Entered';
            }

            const existingCategory = allCategoriesData.find(d => d.name === category);
            if (existingCategory) {
                existingCategory.value += 1;
            }
        });
        return (
            <div style={{ width: '100%', height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <p className="text-gray-500">No attendance data with counts found to display in pie chart.</p>
            </div>
        );
    } else if (filteredData.length === 0 && attendanceItems.length === 0) {
        return (
            <div style={{ width: '100%', height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <p className="text-gray-500">No attendance data available for this course.</p>
            </div>
        );
    }
    
    // Ensure all categories are present even if their count is 0 for consistent legend
    const finalData = [
        { name: 'Absent', value: filteredData.find(d => d.name === 'Absent')?.value || 0 },
        { name: 'Present', value: filteredData.find(d => d.name === 'Present')?.value || 0 },
        { name: 'Late', value: filteredData.find(d => d.name === 'Late')?.value || 0 },
        { name: 'Other', value: filteredData.find(d => d.name === 'Other')?.value || 0 },
        { name: 'Not Entered', value: filteredData.find(d => d.name === 'Not Entered')?.value || 0 },
    ].filter(entry => entry.value > 0); //Only show categories that have at least one entry

    // Custom tooltip to display count and percentage
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const dataEntry = payload[0].payload;
            const total = finalData.reduce((sum, entry) => sum + entry.value, 0);
            const percentage = total > 0 ? ((dataEntry.value / total) * 100).toFixed(2) : 0;
            return (
                <div className="custom-tooltip" style={{
                    backgroundColor: '#fff',
                    padding: '10px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    fontSize: '0.875rem'
                }}>
                    <p className="label" style={{ fontWeight: 'bold', color: dataEntry.fill }}>{`${dataEntry.name}`}</p>
                    <p>{`Count: ${dataEntry.value}`}</p>
                    <p>{`Percentage: ${percentage}%`}</p>
                </div>
            );
        }
        return null;
    };

    // Custom label render function
    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
        const radius = innerRadius + (outerRadius - innerRadius) * .5;
        const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
        const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

        return (
            <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="12">
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };


    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={finalData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                >
                    {finalData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                    ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
};

export default AttendancePieChart;