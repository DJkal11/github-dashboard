import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { setFilter, resetFilters } from '../store/dashboardSlice';

const FilterPanel: React.FC = () => {
  const dispatch = useDispatch();
  const { data, filter } = useSelector((state: RootState) => state.dashboard);
  
  // Extract unique categories from data
  const [categories, setCategories] = useState<string[]>([]);
  
  useEffect(() => {
    if (data.length > 0) {
      const uniqueCategories = Array.from(
        new Set(data.map(item => item.category))
      ).filter(Boolean) as string[];
      
      setCategories(uniqueCategories);
    }
  }, [data]);
  
  // Handle filter changes
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value === 'all' ? null : e.target.value;
    dispatch(setFilter({ category: value }));
  };
  
  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    dispatch(setFilter({ [field]: value || null }));
  };
  
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [sortBy, sortOrder] = e.target.value.split('-');
    dispatch(setFilter({
      sortBy: sortBy as 'value' | 'date' | 'label',
      sortOrder: sortOrder as 'asc' | 'desc'
    }));
  };
  
  const handleReset = () => {
    dispatch(resetFilters());
  };
  
  return (
    <div className="card p-5 animate-fade-in mb-6">
      <div className="flex items-center mb-5">
        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mr-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Repository Filters</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Category Filter */}
        <div className="group">
          <label htmlFor="category" className="block text-sm font-medium mb-2 transition-colors group-hover:text-blue-500 dark:group-hover:text-blue-400">
            Category
          </label>
          <div className="relative">
            <select
              id="category"
              value={filter.category || 'all'}
              onChange={handleCategoryChange}
              className="input w-full pl-10 appearance-none transition-all duration-300"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
        
        {/* Date Range Filter */}
        <div className="group">
          <label htmlFor="startDate" className="block text-sm font-medium mb-2 transition-colors group-hover:text-blue-500 dark:group-hover:text-blue-400">
            Start Date
          </label>
          <div className="relative">
            <input
              type="date"
              id="startDate"
              value={filter.startDate || ''}
              onChange={(e) => handleDateChange('startDate', e.target.value)}
              className="input w-full pl-10 transition-all duration-300"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="group">
          <label htmlFor="endDate" className="block text-sm font-medium mb-2 transition-colors group-hover:text-blue-500 dark:group-hover:text-blue-400">
            End Date
          </label>
          <div className="relative">
            <input
              type="date"
              id="endDate"
              value={filter.endDate || ''}
              onChange={(e) => handleDateChange('endDate', e.target.value)}
              className="input w-full pl-10 transition-all duration-300"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
        
        {/* Sort Options */}
        <div className="group">
          <label htmlFor="sort" className="block text-sm font-medium mb-2 transition-colors group-hover:text-blue-500 dark:group-hover:text-blue-400">
            Sort By
          </label>
          <div className="relative">
            <select
              id="sort"
              value={`${filter.sortBy}-${filter.sortOrder}`}
              onChange={handleSortChange}
              className="input w-full pl-10 appearance-none transition-all duration-300"
            >
              <option value="date-desc">Date (Newest First)</option>
              <option value="date-asc">Date (Oldest First)</option>
              <option value="value-desc">Value (Highest First)</option>
              <option value="value-asc">Value (Lowest First)</option>
              <option value="label-asc">Name (A-Z)</option>
              <option value="label-desc">Name (Z-A)</option>
            </select>
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
              </svg>
            </div>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      {/* Reset Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleReset}
          className="btn flex items-center space-x-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white transition-all duration-300 transform hover:scale-105"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Reset Filters</span>
        </button>
      </div>
    </div>
  );
};

export default FilterPanel;