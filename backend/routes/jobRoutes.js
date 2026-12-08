const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { createJob, getJobs, getJobById, getMyJobs, updateJob, deleteJob, jobRules } = require("../controllers/jobController");

const router = express.Router();

router.get("/", protect, getJobs);
router.get("/mine", protect, authorize("recruiter"), getMyJobs);
router.get("/:id", protect, getJobById);
router.post("/", protect, authorize("recruiter"), jobRules, createJob);
router.put("/:id", protect, authorize("recruiter"), jobRules, updateJob);
router.delete("/:id", protect, authorize("recruiter"), deleteJob);

module.exports = router;
