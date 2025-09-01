import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type DataPoint = {
  id: string;
  label: string;
  value: number;
  category: string;
  date: string;
};

type DashboardState = {
  data: DataPoint[];
  filteredData: DataPoint[];
  loading: boolean;
  error: string | null;
  filter: {
    category: string | null;
    startDate: string | null;
    endDate: string | null;
    sortBy: 'value' | 'date' | 'label';
    sortOrder: 'asc' | 'desc';
  };
};

const initialState: DashboardState = {
  data: [],
  filteredData: [],
  loading: false,
  error: null,
  filter: {
    category: null,
    startDate: null,
    endDate: null,
    sortBy: 'date',
    sortOrder: 'desc',
  },
};

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setData: (state, action: PayloadAction<DataPoint[]>) => {
      state.data = action.payload;
      state.filteredData = applyFilters(action.payload, state.filter);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setFilter: (state, action: PayloadAction<Partial<DashboardState['filter']>>) => {
      state.filter = { ...state.filter, ...action.payload };
      state.filteredData = applyFilters(state.data, state.filter);
    },
    resetFilters: (state) => {
      state.filter = initialState.filter;
      state.filteredData = state.data;
    },
  },
});

// Helper function to apply filters
const applyFilters = (data: DataPoint[], filter: DashboardState['filter']) => {
  let result = [...data];

  // Apply category filter
  if (filter.category) {
    result = result.filter(item => item.category === filter.category);
  }

  // Apply date range filter
  if (filter.startDate) {
    result = result.filter(item => new Date(item.date) >= new Date(filter.startDate!));
  }

  if (filter.endDate) {
    result = result.filter(item => new Date(item.date) <= new Date(filter.endDate!));
  }

  // Apply sorting
  result.sort((a, b) => {
    let valueA, valueB;

    switch (filter.sortBy) {
      case 'value':
        valueA = a.value;
        valueB = b.value;
        break;
      case 'date':
        valueA = new Date(a.date).getTime();
        valueB = new Date(b.date).getTime();
        break;
      case 'label':
        valueA = a.label;
        valueB = b.label;
        break;
      default:
        valueA = new Date(a.date).getTime();
        valueB = new Date(b.date).getTime();
    }

    if (filter.sortOrder === 'asc') {
      return valueA > valueB ? 1 : -1;
    } else {
      return valueA < valueB ? 1 : -1;
    }
  });

  return result;
};

export const { setData, setLoading, setError, setFilter, resetFilters } = dashboardSlice.actions;
export default dashboardSlice.reducer;