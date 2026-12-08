const Interview = require("../models/Interview");
const Application = require("../models/Application");
const { createNotification } = require("./notificationController");

const scheduleInterview = async (req, res, next) => {
  try {
    const { applicationId, scheduledAt, mode, locationOrLink, notes } = req.body;
    if (!applicationId || !scheduledAt) return res.status(400).json({ message: "applicationId and scheduledAt are required" });
    const app = await Application.findById(applicationId).populate("job");
    if (!app) return res.status(404).json({ message: "Application not found" });
    if (app.job.recruiter.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed" });
    }
    const interview = await Interview.create({
      application: app._id,
      job: app.job._id,
      student: app.student,
      recruiter: req.user._id,
      scheduledAt,
      mode: mode || "online",
      locationOrLink: locationOrLink || "",
      notes: notes || "",
    });
    app.status = "Interview Scheduled";
    app.statusHistory.push({ status: "Interview Scheduled", note: "Interview scheduled", changedBy: req.user._id });
    await app.save();
    await createNotification({
      user: app.student,
      title: "Interview scheduled",
      message: `Interview for ${app.job.title} on ${new Date(scheduledAt).toLocaleString()}.`,
      type: "interview",
      link: "/student/applications",
    });
    res.status(201).json({ interview });
  } catch (err) { next(err); }
};

const getMyInterviews = async (req, res, next) => {
  try {
    const filter = req.user.role === "recruiter" ? { recruiter: req.user._id } : { student: req.user._id };
    const interviews = await Interview.find(filter)
      .populate("job", "title companyName")
      .populate("student", "name email")
      .populate("recruiter", "name email")
      .sort({ scheduledAt: 1 });
    res.json({ interviews });
  } catch (err) { next(err); }
};

module.exports = { scheduleInterview, getMyInterviews };
