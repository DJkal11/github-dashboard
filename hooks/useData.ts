import useSWR from 'swr';
import { useDispatch } from 'react-redux';
import { setData, setLoading, setError } from '../store/dashboardSlice';
import axios from 'axios';

const fetcher = async (url: string) => {
  // Use relative URL for Next.js API routes instead of direct GitHub API
  const response = await axios.get(url);
  return response.data;
};

export function useGithubData(username: string) {
  const dispatch = useDispatch();
  
  const { data, error, isLoading, mutate } = useSWR(
    username ? `/api/github?username=${encodeURIComponent(username)}` : null,
    fetcher,
    {
      onSuccess: (data) => {
        // Check if data is an array and has content
        if (Array.isArray(data)) {
          if (data.length === 0) {
            // User exists but has no public repositories
            dispatch(setData([]));
            dispatch(setLoading(false));
            return;
          }
          
          // Transform the data to match our dashboard data structure
          const transformedData = data.map((repo: any) => ({
            id: repo.id.toString(),
            label: repo.name,
            value: repo.stargazers_count,
            category: repo.language || 'Unknown',
            date: repo.created_at,
          }));
          
          dispatch(setData(transformedData));
        } else {
          // Handle unexpected data format
          console.warn('Unexpected data format received from GitHub API:', data);
          dispatch(setData([]));
        }
        
        dispatch(setLoading(false));
      },
      onError: (err) => {
        let errorMessage = 'Failed to fetch data';
        
        if (err.response) {
          // Handle specific GitHub API error status codes
          switch (err.response.status) {
            case 404:
              errorMessage = `GitHub user not found. Please check the username.`;
              break;
            case 403:
              if (err.response.data?.message?.includes('rate limit')) {
                const resetTime = err.response.headers?.['x-ratelimit-reset'];
                let resetMessage = '';
                
                if (resetTime) {
                  const resetDate = new Date(resetTime * 1000);
                  resetMessage = ` Rate limit resets at ${resetDate.toLocaleTimeString()}.`;
                }
                
                errorMessage = `GitHub API rate limit exceeded.${resetMessage} Please try again later or add authentication.`;
              } else {
                errorMessage = `Access forbidden: ${err.response.data?.message || 'You may not have permission to access this resource'}`;
              }
              break;
            case 401:
              errorMessage = `Authentication error: ${err.response.data?.message || 'Invalid or expired credentials'}`;
              break;
            case 422:
              errorMessage = `Validation error: ${err.response.data?.message || 'The request was invalid'}`;
              break;
            default:
              errorMessage = `GitHub API error (${err.response.status}): ${err.response.data?.message || err.message}`;
          }
        } else if (err.request) {
          // The request was made but no response was received
          errorMessage = 'Network error: Unable to connect to GitHub API. Please check your internet connection.';
        } else {
          // Something happened in setting up the request
          errorMessage = `Error: ${err.message}`;
        }
        
        dispatch(setError(errorMessage));
        dispatch(setLoading(false));
      },
      onLoadingSlow: () => {
        dispatch(setLoading(true));
      },
      revalidateOnFocus: false,
    }
  );

  return {
    data,
    error,
    isLoading,
    refresh: mutate,
  };
}

export function useRepoDetails(username: string, repo: string) {
  const { data, error, isLoading } = useSWR(
    username && repo ? `/api/github/repo?username=${encodeURIComponent(username)}&repo=${encodeURIComponent(repo)}` : null,
    fetcher
  );

  return {
    repoDetails: data,
    error,
    isLoading,
  };
}

export function useRepoCommits(username: string, repo: string) {
  const { data, error, isLoading } = useSWR(
    username && repo ? `/api/github/commits?username=${encodeURIComponent(username)}&repo=${encodeURIComponent(repo)}` : null,
    fetcher
  );

  return {
    commits: data,
    error,
    isLoading,
  };
}