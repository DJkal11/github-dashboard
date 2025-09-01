import React from 'react';
import Head from 'next/head';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import DarkModeToggle from './DarkModeToggle';

type LayoutProps = {
  children: React.ReactNode;
  title?: string;
};

const Layout: React.FC<LayoutProps> = ({ children, title = 'Dashboard' }) => {
  const { darkMode } = useSelector((state: RootState) => state.theme);

  return (
    <div className="min-h-screen">
      <div className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen transition-colors duration-300">
        <Head>
          <title>{title} | Data Visualization Dashboard</title>
          <meta name="description" content="Interactive data visualization dashboard" />
          <link rel="icon" href="/favicon.ico" />
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        </Head>

        <header className="sticky top-0 z-10 bg-white dark:bg-gray-800 shadow-md backdrop-blur-sm bg-opacity-90 dark:bg-opacity-90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                {title}
              </h1>
              <div className="flex items-center space-x-4">
                <DarkModeToggle />
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
          {children}
        </main>

        <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
              <p>© {new Date().getFullYear()} Data Visualization Dashboard</p>
              <p className="mt-2 text-xs">Built with Next.js, Tailwind CSS, and Redux</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Layout;