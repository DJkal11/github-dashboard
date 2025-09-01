import React from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

type LineChartProps = {
  title: string;
  height?: number;
};

const LineChart: React.FC<LineChartProps> = ({ title, height = 300 }) => {
  const { darkMode } = useSelector((state: RootState) => state.theme);
  const { filteredData } = useSelector((state: RootState) => state.dashboard);

  // Group data by date for time series visualization
  const groupedData = filteredData.reduce((acc: any, item) => {
    const date = new Date(item.date).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = { date, total: 0 };
    }
    acc[date].total += item.value;
    
    // Also track by category if available
    if (item.category) {
      if (!acc[date][item.category]) {
        acc[date][item.category] = 0;
      }
      acc[date][item.category] += item.value;
    }
    
    return acc;
  }, {});

  const chartData = Object.values(groupedData);
  
  // Get unique categories for creating lines
  const categories = new Set<string>();
  filteredData.forEach(item => {
    if (item.category) {
      categories.add(item.category);
    }
  });

  // Generate random colors for categories
  const categoryColors: Record<string, string> = {};
  Array.from(categories).forEach(category => {
    const r = Math.floor(Math.random() * 255);
    const g = Math.floor(Math.random() * 255);
    const b = Math.floor(Math.random() * 255);
    categoryColors[category] = `rgb(${r}, ${g}, ${b})`;
  });

  return (
    <div className="card p-6 hover:shadow-lg transition-all duration-300 animate-fade-in">
      <div className="mb-4">
        <h3 className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {chartData.length} time periods displayed
        </p>
      </div>
      <div className="rounded-lg overflow-hidden transition-all duration-300 hover:scale-[1.01]">
        <ResponsiveContainer width="100%" height={height}>
          <RechartsLineChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
            className="animate-fade-in"
          >
            <defs>
              <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8884d8" stopOpacity={0.2}/>
              </linearGradient>
              {Array.from(categories).map((category, index) => {
                const color = categoryColors[category];
                return (
                  <linearGradient key={`gradient-${category}`} id={`gradient-${category}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={color} stopOpacity={0.2}/>
                  </linearGradient>
                );
              })}
            </defs>
            <CartesianGrid 
              strokeDasharray="5 5" 
              stroke={darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'} 
              vertical={false}
            />
            <XAxis 
              dataKey="date" 
              stroke={darkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)'}
              tick={{ fontSize: 12, fontFamily: '"Inter", sans-serif' }}
              axisLine={{ strokeWidth: 0 }}
              tickLine={{ strokeWidth: 0 }}
              padding={{ left: 10, right: 10 }}
            />
            <YAxis 
              stroke={darkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)'} 
              tick={{ fontSize: 12, fontFamily: '"Inter", sans-serif' }}
              axisLine={{ strokeWidth: 0 }}
              tickLine={{ strokeWidth: 0 }}
              width={40}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                color: darkMode ? '#fff' : '#333',
                border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                padding: '12px',
                fontFamily: '"Inter", sans-serif',
              }}
              labelStyle={{
                fontWeight: 'bold',
                marginBottom: '8px',
                fontSize: '14px',
              }}
              itemStyle={{
                fontSize: '13px',
                padding: '4px 0',
              }}
              formatter={(value) => [`${value}`, undefined]}
            />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                paddingBottom: '20px',
                fontFamily: '"Inter", sans-serif',
                fontSize: '12px',
              }}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#8884d8"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6, strokeWidth: 0, fill: '#8884d8' }}
              name="Total"
              animationDuration={1500}
              animationEasing="ease-out"
              fillOpacity={1}
              fill="url(#totalGradient)"
            />
            {Array.from(categories).map(category => (
              <Line
                key={category}
                type="monotone"
                dataKey={category}
                stroke={categoryColors[category]}
                strokeWidth={2}
                dot={{ r: 3, strokeWidth: 1 }}
                activeDot={{ r: 5, strokeWidth: 0, fill: categoryColors[category] }}
                name={category}
                animationDuration={1500}
                animationEasing="ease-out"
                animationBegin={300}
                fillOpacity={0.3}
                fill={`url(#gradient-${category})`}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default LineChart;