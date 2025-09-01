import { NextApiRequest, NextApiResponse } from 'next';
import axios from 'axios';

type GithubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  created_at: string;
  updated_at: string;
  owner: {
    login: string;
    avatar_url: string;
  };
};

type ErrorResponse = {
  error: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GithubRepo[] | ErrorResponse>
) {
  const { username } = req.query;

  if (!username || typeof username !== 'string') {
    return res.status(400).json({ error: 'Username is required' });
  }

  // Validate username format before making the API call
  // GitHub usernames can only contain alphanumeric characters or hyphens
  // Cannot have multiple consecutive hyphens and cannot begin or end with a hyphen
  const usernameRegex = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
  if (!usernameRegex.test(username)) {
    return res.status(400).json({ 
      error: 'Invalid GitHub username format. Usernames can only contain alphanumeric characters or single hyphens, and cannot begin or end with a hyphen.'
    });
  }

  try {
    // First check if the user exists
    const userCheckUrl = `https://api.github.com/users/${username}`;
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3+json',
    };
    
    // Add authorization if token is available
    // Check both server-side environment variable and client-side public variable
    const githubToken = process.env.GITHUB_TOKEN || process.env.NEXT_PUBLIC_GITHUB_TOKEN;
    if (githubToken) {
      headers.Authorization = `token ${githubToken}`;
    }

    try {
      // Check if user exists first
      await axios.get(userCheckUrl, { headers });
    } catch (userError) {
      if (axios.isAxiosError(userError) && userError.response?.status === 404) {
        return res.status(404).json({ error: `GitHub user '${username}' not found. Please check the username and try again.` });
      }
      // If it's not a 404, let the main request handle the error
    }

    // If we get here, the user exists, so fetch their repos
    const response = await axios.get<GithubRepo[]>(
      `https://api.github.com/users/${username}/repos`,
      { headers }
    );

    // Handle empty repositories case
    if (response.data.length === 0) {
      return res.status(200).json([]);
    }

    return res.status(200).json(response.data);
  } catch (error) {
    console.error('GitHub API error:', error);
    
    if (axios.isAxiosError(error) && error.response) {
      const status = error.response.status;
      
      if (status === 404) {
        return res.status(404).json({ error: `GitHub user '${username}' not found` });
      } else if (status === 403) {
        // Check if it's a rate limit issue
        if (error.response.data?.message?.includes('rate limit')) {
          const resetTime = error.response.headers?.['x-ratelimit-reset'];
          let resetMessage = '';
          
          if (resetTime) {
            const resetDate = new Date(parseInt(resetTime) * 1000);
            resetMessage = ` Rate limit resets at ${resetDate.toLocaleTimeString()}.`;
          }
          
          return res.status(403).json({ 
            error: `GitHub API rate limit exceeded.${resetMessage} Please try again later or add authentication.` 
          });
        } else {
          return res.status(403).json({ 
            error: `Access forbidden: ${error.response.data?.message || 'You may not have permission to access this resource'}` 
          });
        }
      } else if (status === 401) {
        return res.status(401).json({ 
          error: `Authentication error: ${error.response.data?.message || 'Invalid or expired credentials'}` 
        });
      }
    }
    
    return res.status(500).json({ error: 'Failed to fetch GitHub data. Please try again later.' });
  }
}