import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const GradeCategoryChart = ({ categoryItems, categoryName }) => {
    //prepare data for Recharts
    const chartData = categoryItems.map(item => ({
        name: item.item_name, //name of the grade item
        'Points Scored': item.points,
        'Max Points': item.max_points,
    }));

    //simple check for no data
    if (!categoryItems || categoryItems.length === 0) {
        return <p>No grade items available for this category.</p>;
    }

    const maxCategoryPoints = Math.max(...categoryItems.map(item => item.max_points || 0));

    let yAxisMax = maxCategoryPoints;
    if (maxCategoryPoints > 0) {
      if (maxCategoryPoints <= 10) {
          yAxisMax = Math.ceil(maxCategoryPoints / 2.5) * 2.5; //rounds up to nearest 2.5 for small values (e.g. 5, 7.5, 10)
      } else {
          yAxisMax = Math.ceil(maxCategoryPoints / 10) * 10; //rounds up to nearest 10 for larger values
      }
    } else {
      yAxisMax = 10; //default max if maxCategoryPoints is 0 or no items
    }

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const pointsScored = payload.find(p => p.dataKey === 'Points Scored');
            const maxPoints = payload.find(p => p.dataKey === 'Max Points');

            let percentage = 'N/A';
            if (pointsScored && maxPoints && maxPoints.value !== 0) {
                percentage = ((pointsScored.value / maxPoints.value) * 100).toFixed(2) + '%';
            } else if (pointsScored && maxPoints && maxPoints.value === 0 && pointsScored.value === 0) {
                percentage = '0.00%';
            }

            return (
                <div className="custom-tooltip" style={{
                    backgroundColor: '#fff',
                    padding: '10px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    fontSize: '0.875rem'
                }}>
                    <p className="label" style={{ fontWeight: 'bold', marginBottom: '5px' }}>{`${label}`}</p>
                    {pointsScored && (
                        <p style={{ color: pointsScored.color }}>{`Points Scored : ${pointsScored.value}`}</p>
                    )}
                    {maxPoints && (
                        <p style={{ color: maxPoints.color }}>{`Max Points : ${maxPoints.value}`}</p>
                    )}
                    {/* added points total and percentage */}
                    <p style={{ marginTop: '8px', borderTop: '1px solid #eee', paddingTop: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>Grade Percentage : </span>
                        <span>{percentage}</span>
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="grade-category-chart-container w-full h-[500px]">
            <h4 className="text-md font-semibold mb-2 text-center">{categoryName} Performance</h4>
            <ResponsiveContainer>
                {categoryName === 'In-class Activities' ? (
                    <LineChart
                        data={chartData}
                        margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 100,
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} height={80} />
                        <YAxis label={{ value: 'Points', angle: -90, position: 'insideLeft' }} domain={[0, 1]} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend layout="horizontal" verticalAlign="top" align="center" wrapperStyle={{ top: 0, left: 0, right: 0, position: 'absolute' }} />
                        <Line type="linear" dataKey="Points Scored" stroke="#8884d8" activeDot={{ r: 8 }} />
                        <Line type="linear" dataKey="Max Points" stroke="#82ca9d" />
                        
                    </LineChart>
                ) : (
                    <BarChart
                        data={chartData}
                        margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 100,
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} height={80} />
                        <YAxis
                          domain={[0, yAxisMax]}
                          label={{ value: 'Points', angle: -90, position: 'insideLeft', dy: 30 }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend layout="horizontal" verticalAlign="top" align="center" wrapperStyle={{ top: 0, left: 0, right: 0, position: 'absolute' }} />
                        <Bar dataKey="Points Scored" fill="#8884d8" />
                        <Bar dataKey="Max Points" fill="#82ca9d" />
                    </BarChart>
                )}
            </ResponsiveContainer>
        </div>
    );
};

export default GradeCategoryChart;