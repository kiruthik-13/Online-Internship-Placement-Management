const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { applyToJob, getMyApplications, getJobApplications, updateApplicationStatus, withdrawApplication } = require("../controllers/applicationController");

const router = express.Router();

router.post("/", protect, authorize("student"), applyToJob);
router.get("/my", protect, authorize("student"), getMyApplications);
router.get("/job/:jobId", protect, authorize("recruiter", "admin"), getJobApplications);
router.patch("/:id/status", protect, authorize("recruiter", "admin"), updateApplicationStatus);
router.patch("/:id/withdraw", protect, authorize("student"), withdrawApplication);

module.exports = router;
