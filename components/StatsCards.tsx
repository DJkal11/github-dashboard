import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const StatsCards: React.FC = () => {
  const { data, filteredData } = useSelector((state: RootState) => state.dashboard);

  // Calculate statistics
  const totalItems = filteredData.length;
  const totalValue = filteredData.reduce((sum, item) => sum + item.value, 0);
  const averageValue = totalItems > 0 ? totalValue / totalItems : 0;
  
  // Find highest value item
  const highestValueItem = filteredData.length > 0 
    ? filteredData.reduce((prev, current) => (prev.value > current.value) ? prev : current)
    : null;

  // Count categories
  const categories = filteredData.reduce((acc: Record<string, number>, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});
  
  const topCategory = Object.entries(categories).length > 0
    ? Object.entries(categories).reduce((a, b) => a[1] > b[1] ? a : b)[0]
    : 'None';

  const stats = [
    {
      name: 'Total Items',
      value: totalItems,
      description: 'Total number of items in current filter',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
        </svg>
      ),
    },
    {
      name: 'Total Value',
      value: totalValue.toLocaleString(),
      description: 'Sum of all values',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      name: 'Average Value',
      value: averageValue.toLocaleString(undefined, { maximumFractionDigits: 2 }),
      description: 'Average value per item',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      name: 'Top Category',
      value: topCategory,
      description: 'Most common category',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in">
      {stats.map((stat, index) => (
        <div 
          key={stat.name} 
          className="card group hover:translate-y-[-5px] hover:shadow-xl transition-all duration-300"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-3 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all duration-300">
                {stat.icon}
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {stat.name}
                  </dt>
                  <dd>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stat.value}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 border-t border-gray-100 dark:border-gray-700">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {stat.description}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;