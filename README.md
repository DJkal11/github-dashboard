# GitHub Repository Explorer

## Overview
This Next.js application allows users to search for GitHub repositories by username and view detailed information about them. It features a responsive UI with dark mode support, interactive charts, and comprehensive error handling.

## Features
- Search for GitHub repositories by username
- View repository statistics and details
- Interactive data visualization with charts
- Dark mode support
- Responsive design for all devices
- Comprehensive error handling

## Getting Started

### Prerequisites
- Node.js 14.x or higher
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd nextjs-app
```

2. Install dependencies
```bash
npm install
# or
yarn install
```

3. Set up GitHub API token (recommended to avoid rate limits)
```bash
cp .env.local.example .env.local
```
Then edit `.env.local` and add your GitHub personal access token.

4. Start the development server
```bash
npm run dev
# or
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## GitHub API Rate Limits

The GitHub API has rate limits for unauthenticated requests (60 requests per hour). To increase this limit:

1. Create a personal access token at [GitHub Settings > Developer settings > Personal access tokens](https://github.com/settings/tokens)
2. No specific scopes are required for accessing public repositories
3. Add the token to your `.env.local` file as `GITHUB_TOKEN=your_token_here`
4. Restart the development server

With authentication, your rate limit increases to 5,000 requests per hour.

## Error Handling

The application includes comprehensive error handling for various scenarios:

- User not found: Displays suggestions for popular GitHub users
- Rate limit exceeded: Provides instructions for setting up a GitHub token
- No repositories: Shows a message when a user exists but has no public repositories
- Network errors: Handles connection issues gracefully

## Tech Stack

- Next.js
- TypeScript
- Redux Toolkit
- SWR for data fetching
- Tailwind CSS for styling
- Chart.js for data visualization
- Axios for API requests

## Testing

Run tests with:

```bash
npm test
# or
yarn test
```