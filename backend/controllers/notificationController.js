const Notification = require("../models/Notification");

const createNotification = async ({ user, title, message, type = "info", link = "" }) => {
  try {
    await Notification.create({ user, title, message, type, link });
  } catch (e) {
    console.error("Notification create failed:", e.message);
  }
};

const getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ notifications });
  } catch (err) { next(err); }
};

const markRead = async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true });
    res.json({ message: "Marked read" });
  } catch (err) { next(err); }
};

const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ message: "All marked read" });
  } catch (err) { next(err); }
};

module.exports = { createNotification, getMyNotifications, markRead, markAllRead };
