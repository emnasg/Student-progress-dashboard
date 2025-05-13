import React from 'react';
import {
    Bar,
    BarChart,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis, YAxis
} from 'recharts';

const GradeComparisonChart = ({ enrolledCourses }) => {
    // Process data for Final Grade Comparison
    const gradesData = enrolledCourses.map(enrollment => ({
        courseName: enrollment.Course_offering?.Course?.course_name || 'N/A',
        finalGrade: enrollment.calculated_final_grade || 0,
        unfilledGrade: 100 - (enrollment.calculated_final_grade || 0),
    }));

    if (!gradesData || gradesData.length === 0) {
        return <p className="text-center text-gray-500">No grade data available to display a comparison.</p>;
    }

    const progressColors = [
        '#4CAF50', // Green
        '#FFC107', // Amber
        '#FF4081', // Pink
        '#00BCD4', // Light Blue
        '#FF5722', // Deep Orange
        '#00BFA5', // Teal
        '#E91E63', // Rose
    ];

    // Custom YAxis Tick for Course Name - Now supports multi-line
    const CustomYAxisTick = (props) => {
        const { x, y, payload } = props;
        const courseName = payload.value;
        const MAX_CHARS_PER_LINE = 20; //desired line length
        const words = courseName.split(' ');
        let lines = [];
        let currentLine = '';

        words.forEach(word => {
            if ((currentLine + word).length <= MAX_CHARS_PER_LINE) {
                currentLine += (currentLine === '' ? '' : ' ') + word;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        });
        lines.push(currentLine);

        // Handle cases where a single word is too long
        if (lines.length === 1 && lines[0].length > MAX_CHARS_PER_LINE) {
            lines = []; // Reset to handle single long word
            for (let i = 0; i < courseName.length; i += MAX_CHARS_PER_LINE) {
                lines.push(courseName.substring(i, i + MAX_CHARS_PER_LINE));
            }
        }

        return (
            <g transform={`translate(${x},${y})`}>
                <text x={0} y={0} dy={5} textAnchor="end" fill="#666" fontSize="12">
                    {lines.map((line, i) => (
                        <tspan key={i} x={0} dy={i === 0 ? 0 : 15}>
                            {line}
                        </tspan>
                    ))}
                </text>
            </g>
        );
    };

    return (
        <div className="w-full h-[400px] flex flex-col items-center justify-center">
            
            <ResponsiveContainer width="90%" height="80%">
                <BarChart
                    layout="vertical"
                    data={gradesData}
                    barCategoryGap="20%"
                    margin={{
                        top: 20,
                        right: 20,
                        left: 5,
                        bottom: 20,
                    }}
                >
                    <XAxis
                        type="number"
                        domain={[0, 100]}
                        tickFormatter={(value) => `${value}%`}
                        label={{ value: 'Final Grade (%)', position: 'insideBottom', offset: 0, dy: 15 }}
                    />
                    <YAxis
                        dataKey="courseName"
                        type="category"
                        textAnchor='middle'
                        width={100}
                        tickLine={false}
                        axisLine={false}
                        tick={<CustomYAxisTick />}
                    />
                    <Tooltip
                        formatter={(value, name, props) => {
                            if (name === 'finalGrade') {
                                return [`${value.toFixed(0)}%`, `Grade for ${props.payload.courseName}`];
                            }
                            return null;
                        }}
                    />

                    {/*
                        The main progress bar (colored, filled portion).
                        This must be rendered *first* for a left-to-right fill effect with a background.
                    */}
                    <Bar
                        dataKey="finalGrade"
                        stackId="a"
                        barSize={30}
                    >
                        {
                            gradesData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={progressColors[index % progressColors.length]}
                                    radius={[5, 0, 0, 5]}
                                />
                            ))
                        }
                    </Bar>

                    {/*
                        The unfilled portion (grey background).
                        This must be rendered *second* to appear behind the filled bar and complete the 100%.
                    */}
                    <Bar
                        dataKey="unfilledGrade"
                        stackId="a"
                        fill="#E0E0E0"
                        radius={[0, 5, 5, 0]}
                        barSize={30}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default GradeComparisonChart;