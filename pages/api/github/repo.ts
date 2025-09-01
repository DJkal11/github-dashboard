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
  res: NextApiResponse<GithubRepo | ErrorResponse>
) {
  const { username, repo } = req.query;

  if (!username || typeof username !== 'string') {
    return res.status(400).json({ error: 'Username is required' });
  }

  if (!repo || typeof repo !== 'string') {
    return res.status(400).json({ error: 'Repository name is required' });
  }

  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3+json',
    };
    
    // Add authorization if token is available
    // Check both server-side environment variable and client-side public variable
    const githubToken = process.env.GITHUB_TOKEN || process.env.NEXT_PUBLIC_GITHUB_TOKEN;
    if (githubToken) {
      headers.Authorization = `token ${githubToken}`;
    }

    const response = await axios.get<GithubRepo>(
      `https://api.github.com/repos/${username}/${repo}`,
      { headers }
    );

    return res.status(200).json(response.data);
  } catch (error) {
    console.error('GitHub API error:', error);
    
    if (axios.isAxiosError(error) && error.response) {
      const status = error.response.status;
      
      if (status === 404) {
        return res.status(404).json({ error: `Repository '${repo}' not found for user '${username}'` });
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
    
    return res.status(500).json({ error: 'Failed to fetch GitHub repository data. Please try again later.' });
  }
}