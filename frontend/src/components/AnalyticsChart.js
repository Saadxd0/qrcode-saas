import React from 'react';
import { Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AnalyticsChart = ({ analytics }) => {
  const lineChartData = {
    labels: analytics.scansByDay?.map(item => item.date) || [],
    datasets: [
      {
        label: 'Scans per Day',
        data: analytics.scansByDay?.map(item => item.count) || [],
        borderColor: 'rgb(147, 51, 234)',
        backgroundColor: 'rgba(147, 51, 234, 0.5)',
        tension: 0.4
      }
    ]
  };

  const pieChartData = {
    labels: Object.keys(analytics.deviceBreakdown || {}),
    datasets: [
      {
        data: Object.values(analytics.deviceBreakdown || {}),
        backgroundColor: ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'],
        borderWidth: 0
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: document.documentElement.classList.contains('dark') ? '#fff' : '#000'
        }
      }
    },
    scales: {
      y: {
        ticks: { color: document.documentElement.classList.contains('dark') ? '#fff' : '#000' }
      },
      x: {
        ticks: { color: document.documentElement.classList.contains('dark') ? '#fff' : '#000' }
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-3">Daily Scans</h3>
        <Line data={lineChartData} options={options} />
      </div>
      
      <div>
        <h3 className="text-lg font-semibold mb-3">Device Breakdown</h3>
        <Pie data={pieChartData} options={options} />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Scans</p>
          <p className="text-2xl font-bold">{analytics.totalScans || 0}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Unique Visitors</p>
          <p className="text-2xl font-bold">{analytics.uniqueIPs || 0}</p>
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-semibold mb-3">Top Countries</h3>
        <div className="space-y-2">
          {analytics.topCountries?.slice(0, 5).map((country, idx) => (
            <div key={idx} className="flex justify-between items-center">
              <span>{country.country}</span>
              <span className="font-semibold">{country.count} scans</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsChart;