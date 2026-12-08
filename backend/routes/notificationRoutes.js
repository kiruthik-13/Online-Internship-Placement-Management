const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getMyNotifications, markRead, markAllRead } = require("../controllers/notificationController");

const router = express.Router();
router.use(protect);
router.get("/", getMyNotifications);
router.patch("/:id/read", markRead);
router.patch("/read-all", markAllRead);

module.exports = router;
