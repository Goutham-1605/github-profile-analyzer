const { pool } = require("./db");

const initDB = async () => {
  const createProfilesTable = `
    CREATE TABLE IF NOT EXISTS github_profiles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      name VARCHAR(200),
      bio TEXT,
      avatar_url VARCHAR(500),
      profile_url VARCHAR(500),
      company VARCHAR(200),
      blog VARCHAR(300),
      location VARCHAR(200),
      email VARCHAR(200),
      hireable BOOLEAN,
      twitter_username VARCHAR(100),
      
      -- Core stats
      public_repos INT DEFAULT 0,
      public_gists INT DEFAULT 0,
      followers INT DEFAULT 0,
      following INT DEFAULT 0,
      
      -- Computed insights
      account_age_days INT DEFAULT 0,
      avg_repos_per_year DECIMAL(10,2) DEFAULT 0,
      follower_following_ratio DECIMAL(10,4) DEFAULT 0,
      
      -- Language insights (JSON array)
      top_languages JSON,
      
      -- Repo insights
      total_stars INT DEFAULT 0,
      total_forks INT DEFAULT 0,
      total_watchers INT DEFAULT 0,
      most_starred_repo VARCHAR(200),
      most_starred_repo_stars INT DEFAULT 0,
      
      -- Activity insights
      has_website BOOLEAN DEFAULT FALSE,
      is_hireable BOOLEAN DEFAULT FALSE,
      profile_completeness_score INT DEFAULT 0,
      
      -- Timestamps
      github_created_at DATETIME,
      github_updated_at DATETIME,
      analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `;

  try {
    await pool.execute(createProfilesTable);
    console.log("Database tables initialized");
  } catch (err) {
    console.error("Failed to initialize DB:", err.message);
    throw err;
  }
};

module.exports = { initDB };
