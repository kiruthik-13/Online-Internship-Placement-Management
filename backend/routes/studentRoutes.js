const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const { getMyProfile, upsertMyProfile, uploadResume } = require("../controllers/studentController");

const router = express.Router();

router.use(protect, authorize("student"));
router.get("/profile", getMyProfile);
router.put("/profile", upsertMyProfile);
router.post("/profile/resume", upload.single("resume"), uploadResume);

module.exports = router;
