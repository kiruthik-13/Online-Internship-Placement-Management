const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { getStats, getUsers, getAllJobs, toggleJobStatus } = require("../controllers/adminController");

const router = express.Router();
router.use(protect, authorize("admin"));
router.get("/stats", getStats);
router.get("/users", getUsers);
router.get("/jobs", getAllJobs);
router.patch("/jobs/:id/toggle-status", toggleJobStatus);

module.exports = router;
