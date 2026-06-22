const axios = require("axios");

const githubAPI = axios.create({
  baseURL: "https://api.github.com",
  headers: {
    Accept: "application/vnd.github.v3+json",
    ...(process.env.GITHUB_TOKEN && {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    }),
  },
  timeout: 10000,
});


const fetchUserProfile = async (username) => {
  try {
    const res = await githubAPI.get(`/users/${username}`);
    return res.data;
  } catch (err) {
    if (err.response?.status === 404) {
      throw new Error(`GitHub user "${username}" not found`);
    }
    if (err.response?.status === 403) {
      throw new Error("GitHub API rate limit exceeded. Set GITHUB_TOKEN in .env to increase limits.");
    }
    throw new Error(`GitHub API error: ${err.message}`);
  }
};


const fetchUserRepos = async (username) => {
  let repos = [];
  let page = 1;

  while (true) {
    const res = await githubAPI.get(`/users/${username}/repos`, {
      params: { per_page: 100, page, sort: "updated" },
    });

    repos = repos.concat(res.data);

    
    if (res.data.length < 100) break;
    page++;

    
    if (repos.length >= 500) break;
  }

  return repos;
};


const computeInsights = (profile, repos) => {
  
  const createdAt = new Date(profile.created_at);
  const now = new Date();
  const accountAgeDays = Math.floor((now - createdAt) / (1000 * 60 * 60 * 24));
  const accountAgeYears = accountAgeDays / 365 || 1;

  
  const totalStars = repos.reduce((acc, r) => acc + r.stargazers_count, 0);
  const totalForks = repos.reduce((acc, r) => acc + r.forks_count, 0);
  const totalWatchers = repos.reduce((acc, r) => acc + r.watchers_count, 0);

  
  const mostStarred = repos.sort((a, b) => b.stargazers_count - a.stargazers_count)[0];

 
  const langCount = {};
  repos.forEach((r) => {
    if (r.language) {
      langCount[r.language] = (langCount[r.language] || 0) + 1;
    }
  });
  const topLanguages = Object.entries(langCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([lang, count]) => ({ language: lang, repo_count: count }));

  
  let completenessScore = 0;
  if (profile.name) completenessScore += 15;
  if (profile.bio) completenessScore += 20;
  if (profile.location) completenessScore += 10;
  if (profile.email) completenessScore += 15;
  if (profile.blog) completenessScore += 10;
  if (profile.company) completenessScore += 10;
  if (profile.twitter_username) completenessScore += 10;
  if (profile.hireable) completenessScore += 10;

  return {
    account_age_days: accountAgeDays,
    avg_repos_per_year: parseFloat((profile.public_repos / accountAgeYears).toFixed(2)),
    follower_following_ratio: profile.following > 0
      ? parseFloat((profile.followers / profile.following).toFixed(4))
      : profile.followers,
    top_languages: JSON.stringify(topLanguages),
    total_stars: totalStars,
    total_forks: totalForks,
    total_watchers: totalWatchers,
    most_starred_repo: mostStarred?.full_name || null,
    most_starred_repo_stars: mostStarred?.stargazers_count || 0,
    has_website: !!profile.blog,
    is_hireable: !!profile.hireable,
    profile_completeness_score: completenessScore,
  };
};

module.exports = { fetchUserProfile, fetchUserRepos, computeInsights };
