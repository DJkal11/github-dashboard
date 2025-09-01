import React, { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartType,
} from 'chart.js';
import { Bar, getElementAtEvent } from 'react-chartjs-2';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

type BarChartProps = {
  title: string;
  height?: number;
};

const BarChart: React.FC<BarChartProps> = ({ title, height = 300 }) => {
  const chartRef = useRef<ChartJS<'bar'>>(null);
  const { darkMode } = useSelector((state: RootState) => state.theme);
  const { filteredData } = useSelector((state: RootState) => state.dashboard);

  // Update chart theme when dark mode changes
  useEffect(() => {
    const chart = chartRef.current;
    if (chart) {
      chart.options.plugins!.title!.color = darkMode ? 'white' : 'black';
      chart.options.scales!.x!.ticks!.color = darkMode ? 'white' : 'black';
      chart.options.scales!.y!.ticks!.color = darkMode ? 'white' : 'black';
      chart.options.scales!.x!.grid!.color = darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
      chart.options.scales!.y!.grid!.color = darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
      chart.update();
    }
  }, [darkMode]);

  // Prepare data for the chart
  const labels = filteredData.map(item => item.label);
  const values = filteredData.map(item => item.value);

  // Generate random colors for bars
  const generateColors = (count: number) => {
    const colors = [];
    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * 255);
      const g = Math.floor(Math.random() * 255);
      const b = Math.floor(Math.random() * 255);
      colors.push(`rgba(${r}, ${g}, ${b}, 0.7)`);
    }
    return colors;
  };

  const backgroundColors = generateColors(labels.length);

  const data = {
    labels,
    datasets: [
      {
        label: title,
        data: values,
        backgroundColor: backgroundColors,
        borderColor: backgroundColors.map(color => color.replace('0.7', '1')),
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: darkMode ? 'white' : 'black',
        },
      },
      title: {
        display: true,
        text: title,
        color: darkMode ? 'white' : 'black',
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      x: {
        ticks: {
          color: darkMode ? 'white' : 'black',
        },
        grid: {
          color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        },
      },
      y: {
        ticks: {
          color: darkMode ? 'white' : 'black',
        },
        grid: {
          color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
  };

  return (
    <div className="card p-6 hover:shadow-lg transition-all duration-300 animate-fade-in">
      <div className="mb-4">
        <h3 className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {filteredData.length} items displayed
        </p>
      </div>
      <div 
        className="rounded-lg overflow-hidden transition-all duration-300 hover:scale-[1.01]"
        style={{ height: `${height}px` }}
      >
        <Bar 
          ref={chartRef} 
          data={data} 
          options={{
            ...options,
            plugins: {
              ...options.plugins,
              legend: {
                ...options.plugins.legend,
                labels: {
                  ...options.plugins.legend.labels,
                  font: {
                    family: '"Inter", sans-serif',
                    size: 12
                  },
                  usePointStyle: true,
                  padding: 20
                }
              },
              title: {
                ...options.plugins.title,
                display: false // We're using our own title
              },
              tooltip: {
                ...options.plugins.tooltip,
                backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                titleFont: {
                  family: '"Inter", sans-serif',
                  size: 14,
                  weight: 'bold'
                },
                bodyFont: {
                  family: '"Inter", sans-serif',
                  size: 13
                },
                padding: 12,
                borderColor: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                borderWidth: 1,
                displayColors: true,
                boxPadding: 5,
                usePointStyle: true,
                titleColor: darkMode ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.9)',
                bodyColor: darkMode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.8)'
              }
            },
            scales: {
              ...options.scales,
              x: {
                ...options.scales.x,
                grid: {
                  ...options.scales.x.grid,
                  drawBorder: false,
                  display: false
                }
              },
              y: {
                ...options.scales.y,
                grid: {
                  ...options.scales.y.grid,
                  drawBorder: false,
                  borderDash: [5, 5]
                },
                beginAtZero: true
              }
            },
            animation: {
              duration: 1000,
              easing: 'easeOutQuart'
            }
          }} 
        />
      </div>
    </div>
  );
};

export default BarChart;