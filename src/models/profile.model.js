const { pool } = require("../config/db");

const upsertProfile = async (data) => {
  const sql = `
    INSERT INTO github_profiles (
      username, name, bio, avatar_url, profile_url, company, blog,
      location, email, hireable, twitter_username,
      public_repos, public_gists, followers, following,
      account_age_days, avg_repos_per_year, follower_following_ratio,
      top_languages, total_stars, total_forks, total_watchers,
      most_starred_repo, most_starred_repo_stars,
      has_website, is_hireable, profile_completeness_score,
      github_created_at, github_updated_at, analyzed_at
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NOW())
    ON DUPLICATE KEY UPDATE
      name = VALUES(name), bio = VALUES(bio), avatar_url = VALUES(avatar_url),
      company = VALUES(company), blog = VALUES(blog), location = VALUES(location),
      email = VALUES(email), hireable = VALUES(hireable), twitter_username = VALUES(twitter_username),
      public_repos = VALUES(public_repos), public_gists = VALUES(public_gists),
      followers = VALUES(followers), following = VALUES(following),
      account_age_days = VALUES(account_age_days), avg_repos_per_year = VALUES(avg_repos_per_year),
      follower_following_ratio = VALUES(follower_following_ratio),
      top_languages = VALUES(top_languages), total_stars = VALUES(total_stars),
      total_forks = VALUES(total_forks), total_watchers = VALUES(total_watchers),
      most_starred_repo = VALUES(most_starred_repo),
      most_starred_repo_stars = VALUES(most_starred_repo_stars),
      has_website = VALUES(has_website), is_hireable = VALUES(is_hireable),
      profile_completeness_score = VALUES(profile_completeness_score),
      github_updated_at = VALUES(github_updated_at),
      analyzed_at = NOW()
  `;

  const values = [
    data.username, data.name, data.bio, data.avatar_url, data.profile_url,
    data.company, data.blog, data.location, data.email, data.hireable,
    data.twitter_username, data.public_repos, data.public_gists,
    data.followers, data.following, data.account_age_days,
    data.avg_repos_per_year, data.follower_following_ratio,
    data.top_languages, data.total_stars, data.total_forks,
    data.total_watchers, data.most_starred_repo, data.most_starred_repo_stars,
    data.has_website, data.is_hireable, data.profile_completeness_score,
    data.github_created_at, data.github_updated_at,
  ];

  const [result] = await pool.execute(sql, values);
  return result;
};

const getAllProfiles = async ({ page = 1, limit = 10, sortBy = "analyzed_at", order = "DESC" }) => {
  const allowedSort = ["followers", "public_repos", "total_stars", "analyzed_at", "profile_completeness_score"];
  const col = allowedSort.includes(sortBy) ? sortBy : "analyzed_at";
  const dir = order.toUpperCase() === "ASC" ? "ASC" : "DESC";
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(
    `SELECT * FROM github_profiles ORDER BY ${col} ${dir} LIMIT ${Number(limit)} OFFSET ${offset}`
  );
  const [[{ total }]] = await pool.query("SELECT COUNT(*) as total FROM github_profiles");

  return { profiles: rows, total, page: Number(page), limit: Number(limit) };
};

const getProfileByUsername = async (username) => {
  const [rows] = await pool.execute(
    "SELECT * FROM github_profiles WHERE username = ?",
    [username.toLowerCase()]
  );
  return rows[0] || null;
};

const deleteProfile = async (username) => {
  const [result] = await pool.execute(
    "DELETE FROM github_profiles WHERE username = ?",
    [username.toLowerCase()]
  );
  return result.affectedRows;
};

const getProfilesByUsernames = async (usernames) => {
  const placeholders = usernames.map(() => "?").join(",");
  const [rows] = await pool.execute(
    `SELECT * FROM github_profiles WHERE username IN (${placeholders})`,
    usernames
  );
  return rows;
};

module.exports = { upsertProfile, getAllProfiles, getProfileByUsername, deleteProfile, getProfilesByUsernames };
