import React from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';

const GradeCategoryChart = ({ categoryItems, categoryName }) => {
  // Prepare data for Recharts
  //recharts expects an array of objects
  //each object should have the same keys
  //we are using the item_name as the name of the grade item
  //and the points and max_points as the data for the bars
  const chartData = categoryItems.map(item => ({
    name: item.item_name, //name of the grade item
    'Points Scored': item.points,
    'Max Points': item.max_points,
  }));

  //simple check for no data
  if (!categoryItems || categoryItems.length === 0) {
    return <p>No grade items available for this category.</p>;
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const pointsScored = payload.find(p => p.dataKey === 'Points Scored');
      const maxPoints = payload.find(p => p.dataKey === 'Max Points');

      let percentage = 'N/A';
      if (pointsScored && maxPoints && maxPoints.value !== 0) {
        percentage = ((pointsScored.value / maxPoints.value) * 100).toFixed(2) + '%';
      } else if (pointsScored && maxPoints && maxPoints.value === 0 && pointsScored.value === 0) {
        percentage = '0.00%'; // Or 'N/A' if you consider 0/0 as undefined grade
      }

      return (
        <div className="custom-tooltip" style={{
          backgroundColor: '#fff',
          padding: '10px',
          border: '1px solid #ccc',
          borderRadius: '4px',
          fontSize: '0.875rem' // Smaller font for tooltip content
        }}>
          <p className="label" style={{ fontWeight: 'bold', marginBottom: '5px' }}>{`${label}`}</p>
          {pointsScored && (
            <p style={{ color: pointsScored.color }}>{`Points Scored : ${pointsScored.value}`}</p>
          )}
          {maxPoints && (
            <p style={{ color: maxPoints.color }}>{`Max Points : ${maxPoints.value}`}</p>
          )}
          {/* Added Points Total and Percentage */}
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
          <YAxis label={{ value: 'Points', angle: -90, position: 'insideLeft' }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend layout="horizontal" verticalAlign="top" align="center" wrapperStyle={{ top: 0, left: 0, right: 0, position: 'absolute' }} />
          <Bar dataKey="Points Scored" fill="#8884d8" />
          <Bar dataKey="Max Points" fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GradeCategoryChart;