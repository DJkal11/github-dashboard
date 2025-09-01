import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useSelector, useDispatch } from 'react-redux';
import DarkModeToggle from '../DarkModeToggle';

// Mock the react-redux hooks
jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useSelector: jest.fn(),
  useDispatch: jest.fn(),
}));

const mockUseSelector = useSelector as jest.Mock;
const mockUseDispatch = useDispatch as jest.Mock;
const mockDispatch = jest.fn();

describe('DarkModeToggle', () => {
  beforeEach(() => {
    mockUseDispatch.mockReturnValue(mockDispatch);
    mockDispatch.mockClear();
  });

  it('renders the sun icon when in dark mode', () => {
    // Mock the dark mode state
    mockUseSelector.mockImplementation(() => ({
      darkMode: true,
    }));

    render(<DarkModeToggle />);
    
    // Check if the sun icon is rendered
    const button = screen.getByRole('button', { name: /toggle dark mode/i });
    expect(button).toBeInTheDocument();
    
    // The sun icon should be visible when in dark mode
    const sunIcon = button.querySelector('.text-yellow-400');
    expect(sunIcon).toBeInTheDocument();
  });

  it('renders the moon icon when in light mode', () => {
    // Mock the light mode state
    mockUseSelector.mockImplementation(() => ({
      darkMode: false,
    }));

    render(<DarkModeToggle />);
    
    // Check if the moon icon is rendered
    const button = screen.getByRole('button', { name: /toggle dark mode/i });
    expect(button).toBeInTheDocument();
    
    // The moon icon should be visible when in light mode
    const moonIcon = button.querySelector('.text-gray-700');
    expect(moonIcon).toBeInTheDocument();
  });

  it('dispatches toggleDarkMode action when clicked', () => {
    // Mock the dark mode state
    mockUseSelector.mockImplementation(() => ({
      darkMode: true,
    }));

    render(<DarkModeToggle />);
    
    // Click the toggle button
    const button = screen.getByRole('button', { name: /toggle dark mode/i });
    fireEvent.click(button);
    
    // Check if the toggleDarkMode action was dispatched
    expect(mockDispatch).toHaveBeenCalledTimes(1);
  });
});