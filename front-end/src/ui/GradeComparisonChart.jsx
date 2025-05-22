import React from 'react';
import {
    Bar,
    BarChart,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis, YAxis
} from 'recharts';

/**
 * It can be used for comparing student assignment grades or a student's final course grades.
 *
 * @param {Object[]} gradesData - An array of data objects to be plotted.
 * @param {string} dataKey - The key in each data object that holds the primary grade value, like 'percentage' & 'finalGrade'.
 * @param {string} yAxisKey - The key in each data object that holds the label for the Y-axis, like 'studentName' & 'courseName'.
 * @param {string} xAxisLabel - The label to display for the X-axis, like 'Assignment Grade (%)' & 'Final Course Grade (%)'.
 * @param {string} chartTitle - The main title for the chart.
 * 
 */
const GradeComparisonChart = ({ gradesData, dataKey, yAxisKey, xAxisLabel, chartTitle, unfilledDataKey }) => {

    if (!gradesData || gradesData.length === 0) {
        return <p className="text-center text-gray-500">No {xAxisLabel.toLowerCase()} data available to display a comparison.</p>;
    }

    //Sort data by the main dataKey for better visualization, highest to lowest
    const sortedData = [...gradesData].sort((a, b) => (b[dataKey] || 0) - (a[dataKey] || 0));

    //Define colors for the main bar based on grade ranges
    const getBarColor = (value) => {
        if (value < 60) {
            return ' #ef4444'; //red for below 60%
        } else if (value >= 60 && value <= 75) {
            return ' #fb923c'; //orange for 60% to 75%
        }
        return ' #21b300'; //green for 75% and above
    };

    //Custom YAxis Tick component for wrapping long labels (course names or student names)
    const CustomYAxisTick = (props) => {
        const { x, y, payload } = props;
        const labelText = payload.value; //This will be the value from yAxisKey
        const MAX_CHARS_PER_LINE = 15; //Max characters before wrapping

        const words = labelText.split(' ');
        let lines = [];
        let currentLine = '';

        words.forEach(word => {
            //Check if adding the next word (plus a space if not the first word) exceeds the limit
            const testLine = currentLine === '' ? word : `${currentLine} ${word}`;
            if (testLine.length <= MAX_CHARS_PER_LINE) {
                currentLine = testLine;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        });
        lines.push(currentLine); //Add the last line

        //Fallback for single, very long words that exceed MAX_CHARS_PER_LINE
        if (lines.length === 1 && lines[0].length > MAX_CHARS_PER_LINE) {
            lines = [];
            for (let i = 0; i < labelText.length; i += MAX_CHARS_PER_LINE) {
                lines.push(labelText.substring(i, i + MAX_CHARS_PER_LINE));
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

    //Custom Tooltip component
    const CustomTooltip = ({ active, payload, label, dataKey, xAxisLabel }) => {
        if (active && payload && payload.length) {
            //Find the payload corresponding to the main dataKey
            const primaryPayload = payload.find(p => p.dataKey === dataKey);

            if (primaryPayload) {
                return (
                    <div className="custom-tooltip" style={{
                        backgroundColor: '#fff',
                        padding: '10px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        fontSize: '0.875rem'
                    }}>
                        {/* 'label' here is the value from yAxisKey (student name or course name) */}
                        <p className="label" style={{ fontWeight: 'bold', marginBottom: '5px' }}>{`${label}`}</p>
                        {/* Display the primary grade value */}
                        <p style={{ color: primaryPayload.color }}>{`${xAxisLabel}: ${primaryPayload.value?.toFixed(0) || 'N/A'}%`}</p>
                    </div>
                );
            }
        }
        return null;
    };

    return (
        <div className="bg-white p-6 rounded shadow-md flex flex-col">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 text-center">{chartTitle}</h2>
            <ResponsiveContainer width="100%" height={Math.max(300, sortedData.length * 40)}>
                <BarChart
                    layout="vertical"
                    data={sortedData}
                    barCategoryGap="20%"
                    margin={{
                        top: 20,
                        right: 20,
                        left: 20,
                        bottom: 20,
                    }}
                >
                    <XAxis
                        type="number"
                        domain={[0, 100]}
                        tickFormatter={(value) => `${value}%`}
                        label={{ value: xAxisLabel, position: 'insideBottom', offset: 0, dy: 15 }}
                    />
                    <YAxis
                        dataKey={yAxisKey}
                        type="category"
                        textAnchor='end' //Changed to 'end' for better alignment with longer names
                        width={120} //Increased width for longer names/course names
                        tickLine={false}
                        axisLine={false}
                        tick={<CustomYAxisTick />}
                    />
                    <Tooltip content={<CustomTooltip dataKey={dataKey} xAxisLabel={xAxisLabel} />} />

                    <Bar
                        dataKey={dataKey}
                        stackId="a" //Use stackId so it can be combined with unfilled bar
                        barSize={25}
                    >
                        {
                            sortedData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={getBarColor(entry[dataKey])}
                                    //Apply radius only to the filled portion if no unfilledDataKey,
                                    //or apply left radius if stacked.
                                    radius={unfilledDataKey ? [5, 0, 0, 5] : [5, 5, 5, 5]}
                                />
                            ))
                        }
                    </Bar>

                    {/* The unfilled portion (grey background) - conditionally rendered */}
                    {unfilledDataKey && (
                        <Bar
                            dataKey={unfilledDataKey}
                            stackId="a"
                            fill="#E0E0E0" //Light grey for the unfilled part
                            radius={[0, 5, 5, 0]} //Apply radius to the right side
                            barSize={20}
                        />
                    )}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default GradeComparisonChart;