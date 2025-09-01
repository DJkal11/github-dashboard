import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://api.github.com',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor for authentication if needed
api.interceptors.request.use(
  (config) => {
    const token = process.env.NEXT_PUBLIC_GITHUB_TOKEN;
    if (token) {
      config.headers.Authorization = `token ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor for error handling and rate limit tracking
api.interceptors.response.use(
  (response) => {
    // Check and log rate limit information if available
    const rateLimit = response.headers['x-ratelimit-limit'];
    const rateLimitRemaining = response.headers['x-ratelimit-remaining'];
    const rateLimitReset = response.headers['x-ratelimit-reset'];
    
    // Track rate limit usage
    if (rateLimit && rateLimitRemaining && rateLimitReset) {
      const remaining = parseInt(rateLimitRemaining);
      const limit = parseInt(rateLimit);
      const resetTime = new Date(parseInt(rateLimitReset) * 1000);
      const usagePercentage = 100 - (remaining / limit * 100);
      
      // Log different levels of warnings based on remaining requests
      if (remaining < 5) {
        console.warn(`⚠️ CRITICAL: GitHub API rate limit critical! Only ${remaining}/${limit} requests remaining (${usagePercentage.toFixed(1)}% used)`);
        console.warn(`Rate limit will reset at: ${resetTime.toLocaleString()}`);
      } else if (remaining < 20) {
        console.warn(`⚠️ WARNING: GitHub API rate limit low! Only ${remaining}/${limit} requests remaining (${usagePercentage.toFixed(1)}% used)`);
        console.warn(`Rate limit will reset at: ${resetTime.toLocaleString()}`);
      } else if (remaining < 50) {
        console.info(`ℹ️ INFO: GitHub API rate limit status: ${remaining}/${limit} requests remaining (${usagePercentage.toFixed(1)}% used)`);
      }
    }
    
    return response;
  },
  (error) => {
    if (error.response) {
      const { status, data, headers } = error.response;
      
      // Get rate limit information if available
      const rateLimitRemaining = headers['x-ratelimit-remaining'];
      const rateLimitReset = headers['x-ratelimit-reset'];
      const resetTime = rateLimitReset ? new Date(parseInt(rateLimitReset) * 1000) : null;
      const resetTimeString = resetTime ? resetTime.toLocaleString() : 'unknown time';
      
      // Handle specific error status codes
      switch (status) {
        case 404:
          console.error(`🔍 API Error (404): Resource not found. This could be due to the resource not existing or incorrect path.`);
          break;
        case 403:
          if (data?.message?.includes('rate limit')) {
            console.error(`🛑 API Rate limit exceeded. Limit will reset at: ${resetTimeString}`);
            console.error(`Consider adding a GitHub token to increase your rate limit.`);
          } else {
            console.error(`🔒 API Error (403): Access forbidden. ${data?.message || 'You may not have permission to access this resource.'}`);
          }
          break;
        case 401:
          console.error(`🔑 API Error (401): Authentication failed. ${data?.message || 'Invalid or expired credentials.'}`);
          break;
        case 422:
          console.error(`⚠️ API Error (422): Validation failed. ${data?.message || 'The request was invalid.'}`);
          break;
        default:
          console.error(`❌ API Error (${status}):`, data?.message || error.message);
      }
    } else if (error.request) {
      // The request was made but no response was received
      console.error('🌐 Network Error: Unable to connect to GitHub API. Please check your internet connection.');
      console.error('Request details:', {
        url: error.config?.url,
        method: error.config?.method,
        timeout: error.config?.timeout
      });
    } else {
      // Something happened in setting up the request
      console.error('⚙️ Request Setup Error:', error.message);
    }
    
    // Add additional context to the error for better debugging
    if (error.config) {
      error.additionalInfo = {
        url: error.config.url,
        method: error.config.method,
        timestamp: new Date().toISOString()
      };
    }
    
    return Promise.reject(error);
  }
);

export default api;

// Example API functions
export const fetchGithubRepos = async (username: string) => {
  try {
    const response = await api.get(`/users/${username}/repos`);
    return response.data;
  } catch (error) {
    console.error('Error fetching GitHub repos:', error);
    throw error;
  }
};

export const fetchRepoStats = async (username: string, repo: string) => {
  try {
    const [repoData, commits, issues, contributors] = await Promise.all([
      api.get(`/repos/${username}/${repo}`),
      api.get(`/repos/${username}/${repo}/commits?per_page=100`),
      api.get(`/repos/${username}/${repo}/issues?state=all&per_page=100`),
      api.get(`/repos/${username}/${repo}/contributors?per_page=100`),
    ]);

    return {
      repoInfo: repoData.data,
      commits: commits.data,
      issues: issues.data,
      contributors: contributors.data,
    };
  } catch (error) {
    console.error('Error fetching repo stats:', error);
    throw error;
  }
};