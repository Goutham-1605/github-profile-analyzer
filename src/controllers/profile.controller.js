const { fetchUserProfile, fetchUserRepos, computeInsights } = require("../services/github.service");
const {
  upsertProfile,
  getAllProfiles,
  getProfileByUsername,
  deleteProfile,
  getProfilesByUsernames,
} = require("../models/profile.model");


const analyzeProfile = async (req, res, next) => {
  try {
    const { username } = req.params;

    
    const [ghProfile, repos] = await Promise.all([
      fetchUserProfile(username),
      fetchUserRepos(username),
    ]);

    
    const insights = computeInsights(ghProfile, repos);

    
    const profileData = {
      username: ghProfile.login.toLowerCase(),
      name: ghProfile.name,
      bio: ghProfile.bio,
      avatar_url: ghProfile.avatar_url,
      profile_url: ghProfile.html_url,
      company: ghProfile.company,
      blog: ghProfile.blog,
      location: ghProfile.location,
      email: ghProfile.email,
      hireable: ghProfile.hireable,
      twitter_username: ghProfile.twitter_username,
      public_repos: ghProfile.public_repos,
      public_gists: ghProfile.public_gists,
      followers: ghProfile.followers,
      following: ghProfile.following,
      github_created_at: new Date(ghProfile.created_at),
      github_updated_at: new Date(ghProfile.updated_at),
      ...insights,
    };

    await upsertProfile(profileData);

  
    profileData.top_languages = JSON.parse(profileData.top_languages);

    res.status(200).json({
      success: true,
      message: `Profile for "${username}" analyzed and stored successfully`,
      data: profileData,
    });
  } catch (err) {
    next(err);
  }
};


const listProfiles = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sortBy = "analyzed_at", order = "DESC" } = req.query;
    const result = await getAllProfiles({ page, limit, sortBy, order });

    result.profiles = result.profiles.map((p) => ({
      ...p,
      top_languages: safeParseJSON(p.top_languages),
    }));

    res.json({
      success: true,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit),
      },
      data: result.profiles,
    });
  } catch (err) {
    next(err);
  }
};


const getProfile = async (req, res, next) => {
  try {
    const { username } = req.params;
    const profile = await getProfileByUsername(username);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: `Profile "${username}" not found. Use POST /api/profiles/analyze/${username} to analyze it first.`,
      });
    }

    profile.top_languages = safeParseJSON(profile.top_languages);
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
};


const removeProfile = async (req, res, next) => {
  try {
    const { username } = req.params;
    const deleted = await deleteProfile(username);

    if (!deleted) {
      return res.status(404).json({ success: false, message: `Profile "${username}" not found` });
    }

    res.json({ success: true, message: `Profile "${username}" deleted successfully` });
  } catch (err) {
    next(err);
  }
};


const compareProfiles = async (req, res, next) => {
  try {
    const { users } = req.query;
    if (!users) {
      return res.status(400).json({ success: false, message: "Provide ?users=user1,user2" });
    }

    const userList = users.split(",").map((u) => u.trim().toLowerCase()).slice(0, 5);
    const profiles = await getProfilesByUsernames(userList);

    const parsed = profiles.map((p) => ({
      ...p,
      top_languages: safeParseJSON(p.top_languages),
    }));

    
    const summary = parsed.map((p) => ({
      username: p.username,
      followers: p.followers,
      public_repos: p.public_repos,
      total_stars: p.total_stars,
      top_language: parsed[0]?.top_languages?.[0]?.language || "N/A",
      profile_completeness_score: p.profile_completeness_score,
      account_age_days: p.account_age_days,
    }));

    res.json({ success: true, comparison: summary, full_data: parsed });
  } catch (err) {
    next(err);
  }
};

const safeParseJSON = (val) => {
  try { return typeof val === "string" ? JSON.parse(val) : val; }
  catch { return val; }
};

module.exports = { analyzeProfile, listProfiles, getProfile, removeProfile, compareProfiles };
