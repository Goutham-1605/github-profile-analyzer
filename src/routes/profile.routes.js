const express = require("express");
const router = express.Router();
const {
  analyzeProfile,
  listProfiles,
  getProfile,
  removeProfile,
  compareProfiles,
} = require("../controllers/profile.controller");


router.get("/compare", compareProfiles);

router.post("/analyze/:username", analyzeProfile);
router.get("/", listProfiles);
router.get("/:username", getProfile);
router.delete("/:username", removeProfile);

module.exports = router;
