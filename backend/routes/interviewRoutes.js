const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { scheduleInterview, getMyInterviews } = require("../controllers/interviewController");

const router = express.Router();
router.use(protect);
router.post("/", authorize("recruiter", "admin"), scheduleInterview);
router.get("/my", getMyInterviews);

module.exports = router;
