-- ============================================================
-- GitHub Profile Analyzer - Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS github_analyzer;
USE github_analyzer;

CREATE TABLE IF NOT EXISTS github_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE COMMENT 'GitHub username (lowercase)',
  name VARCHAR(200) COMMENT 'Display name',
  bio TEXT COMMENT 'Profile bio',
  avatar_url VARCHAR(500) COMMENT 'Profile picture URL',
  profile_url VARCHAR(500) COMMENT 'GitHub profile link',
  company VARCHAR(200) COMMENT 'Company/Organization',
  blog VARCHAR(300) COMMENT 'Website/Blog URL',
  location VARCHAR(200) COMMENT 'Self-reported location',
  email VARCHAR(200) COMMENT 'Public email address',
  hireable BOOLEAN COMMENT 'User marked as open to work',
  twitter_username VARCHAR(100) COMMENT 'Twitter handle',

  -- Core GitHub stats
  public_repos INT DEFAULT 0 COMMENT 'Number of public repositories',
  public_gists INT DEFAULT 0 COMMENT 'Number of public gists',
  followers INT DEFAULT 0 COMMENT 'Follower count',
  following INT DEFAULT 0 COMMENT 'Following count',

  -- Computed insights
  account_age_days INT DEFAULT 0 COMMENT 'Days since GitHub account creation',
  avg_repos_per_year DECIMAL(10,2) DEFAULT 0 COMMENT 'Avg repos created per year',
  follower_following_ratio DECIMAL(10,4) DEFAULT 0 COMMENT 'followers / following ratio',

  -- Language insights
  top_languages JSON COMMENT 'Top 5 languages used [{language, repo_count}]',

  -- Repo insights
  total_stars INT DEFAULT 0 COMMENT 'Total stars across all public repos',
  total_forks INT DEFAULT 0 COMMENT 'Total forks across all public repos',
  total_watchers INT DEFAULT 0 COMMENT 'Total watchers across all public repos',
  most_starred_repo VARCHAR(200) COMMENT 'Full name of most starred repo',
  most_starred_repo_stars INT DEFAULT 0 COMMENT 'Star count of most starred repo',

  -- Profile quality insights
  has_website BOOLEAN DEFAULT FALSE COMMENT 'Whether user has a blog/website',
  is_hireable BOOLEAN DEFAULT FALSE COMMENT 'Whether user is open to hire',
  profile_completeness_score INT DEFAULT 0 COMMENT 'Score 0-100 based on filled profile fields',

  -- Timestamps
  github_created_at DATETIME COMMENT 'GitHub account creation date',
  github_updated_at DATETIME COMMENT 'Last GitHub profile update',
  analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'When this analysis was stored',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last DB update'
);
