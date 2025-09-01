import React, { useState, useEffect, useRef } from 'react';
import { useGithubData } from '../hooks/useData';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import axios from 'axios';

const SearchInput: React.FC = () => {
  const [username, setUsername] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { refresh, isLoading } = useGithubData(searchTerm);
  const { error } = useSelector((state: RootState) => state.dashboard);
  const reposLength = useSelector((state: RootState) => state.dashboard.data.length);
  
  // Handle clicks outside the suggestions dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node) && 
          inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Debounce function for search
  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return function(...args: any[]) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };
  
  // Fetch username suggestions
  const fetchSuggestions = async (query: string) => {
    if (!query || query.length < 2) {
      setSuggestions([]);
      setIsSearchingSuggestions(false);
      return;
    }
    
    setIsSearchingSuggestions(true);
    try {
      const response = await axios.get(`https://api.github.com/search/users?q=${query}&per_page=5`);
      const users = response.data.items.map((item: any) => item.login);
      setSuggestions(users);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsSearchingSuggestions(false);
    }
  };
  
  // Debounced version of fetchSuggestions
  const debouncedFetchSuggestions = useRef(debounce(fetchSuggestions, 300)).current;
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUsername(value);
    debouncedFetchSuggestions(value);
  };
  
  const handleSuggestionClick = (suggestion: string) => {
    setUsername(suggestion);
    setShowSuggestions(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchTerm(username);
    refresh();
  };

  return (
    <div className="mb-8 animate-slide-up">
      <div className="relative max-w-3xl mx-auto">
        <div className="flex items-center px-3 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 focus-within:ring-2 focus-within:ring-blue-500 dark:focus-within:ring-blue-400 transition-all duration-200">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="Enter GitHub username"
            className="flex-1 ml-2 p-2 outline-none bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              debouncedFetchSuggestions(e.target.value);
            }}
            onFocus={() => {
              if (suggestions.length > 0) {
                setShowSuggestions(true);
              }
            }}
            disabled={isLoading}
          />
          {username && !isLoading && (
            <button
              onClick={() => {
                setUsername('');
                setSuggestions([]);
              }}
              className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none transition-colors duration-200"
              aria-label="Clear search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
          <button
            className="ml-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-md hover:from-blue-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-w-[80px]"
            onClick={() => {
              setSearchTerm(username);
              setShowSuggestions(false);
            }}
            disabled={isLoading || !username}
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              'Search'
            )}
          </button>
        </div>
        
        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div 
            ref={suggestionsRef}
            className="absolute z-10 w-full bg-white dark:bg-gray-800 mt-2 rounded-lg shadow-xl max-h-60 overflow-auto border border-gray-200 dark:border-gray-700 animate-fade-in"
          >
            {isSearchingSuggestions ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400 flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading suggestions...
              </div>
            ) : (
              suggestions.map((suggestion, index) => (
                <div 
                  key={index}
                  className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-200 dark:border-gray-700 last:border-b-0 transition-colors duration-150 flex items-center"
                  onClick={() => {
                    setUsername(suggestion);
                    setSearchTerm(suggestion);
                    setShowSuggestions(false);
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {suggestion}
                </div>
              ))
            )}
          </div>
        )}
      </div>
      
      {reposLength > 0 && (
        <div className="mt-3 text-sm text-center text-gray-600 dark:text-gray-400 animate-fade-in">
          <span className="font-medium text-blue-600 dark:text-blue-400">{reposLength}</span> repositories found
        </div>
      )}
    </div>
  );
};

export default SearchInput;