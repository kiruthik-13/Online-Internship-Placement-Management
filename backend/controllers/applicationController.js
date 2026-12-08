const Application = require("../models/Application");
const Job = require("../models/Job");
const StudentProfile = require("../models/StudentProfile");
const { createNotification } = require("./notificationController");

const applyToJob = async (req, res, next) => {
  try {
    const { jobId, coverNote } = req.body;
    if (!jobId) return res.status(400).json({ message: "jobId is required" });

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.status !== "open") return res.status(400).json({ message: "This job is not open for applications" });
    if (new Date(job.deadline) < new Date()) return res.status(400).json({ message: "Application deadline has passed" });

    const existing = await Application.findOne({ student: req.user._id, job: jobId });
    if (existing) return res.status(409).json({ message: "You have already applied to this job" });

    const profile = await StudentProfile.findOne({ user: req.user._id });
    const application = await Application.create({
      student: req.user._id,
      job: jobId,
      resumeUrl: profile?.resumeUrl || "",
      coverNote: coverNote || "",
      status: "Applied",
      statusHistory: [{ status: "Applied", note: "Application submitted", changedBy: req.user._id }],
    });

    await createNotification({
      user: job.recruiter,
      title: "New application received",
      message: `${req.user.name} applied for ${job.title}.`,
      type: "application",
      link: `/recruiter/jobs/${job._id}/applications`,
    });

    res.status(201).json({ application });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "You have already applied to this job" });
    next(err);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate({ path: "job", populate: { path: "recruiter", select: "name email" } })
      .sort({ createdAt: -1 });
    res.json({ applications });
  } catch (err) { next(err); }
};

const getJobApplications = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.recruiter.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed" });
    }
    const applications = await Application.find({ job: req.params.jobId })
      .populate("student", "name email")
      .sort({ createdAt: -1 });
    res.json({ applications, job: { id: job._id, title: job.title, companyName: job.companyName } });
  } catch (err) { next(err); }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const allowed = ["Applied", "Under Review", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"];
    if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const application = await Application.findById(req.params.id).populate("job");
    if (!application) return res.status(404).json({ message: "Application not found" });

    const job = application.job;
    if (job.recruiter.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed" });
    }

    application.status = status;
    application.statusHistory.push({ status, note: note || "", changedBy: req.user._id });
    await application.save();

    await createNotification({
      user: application.student,
      title: "Application status updated",
      message: `Your application for ${job.title} is now: ${status}.`,
      type: "status",
      link: "/student/applications",
    });

    res.json({ application });
  } catch (err) { next(err); }
};

const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }
    if (["Selected", "Rejected", "Withdrawn"].includes(application.status)) {
      return res.status(400).json({ message: "Cannot withdraw this application" });
    }
    application.status = "Withdrawn";
    application.statusHistory.push({ status: "Withdrawn", note: "Withdrawn by student", changedBy: req.user._id });
    await application.save();
    res.json({ application });
  } catch (err) { next(err); }
};

module.exports = { applyToJob, getMyApplications, getJobApplications, updateApplicationStatus, withdrawApplication };
