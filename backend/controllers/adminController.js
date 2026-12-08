const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");

const getStats = async (req, res, next) => {
  try {
    const [students, recruiters, jobs, openJobs, applications, selected] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "recruiter" }),
      Job.countDocuments(),
      Job.countDocuments({ status: "open" }),
      Application.countDocuments(),
      Application.countDocuments({ status: "Selected" }),
    ]);

    const byStatus = await Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
    const statusMap = {};
    byStatus.forEach((s) => { statusMap[s._id] = s.count; });

    const recentApplications = await Application.find()
      .populate("student", "name email")
      .populate("job", "title companyName")
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      stats: { students, recruiters, jobs, openJobs, applications, selected },
      applicationsByStatus: statusMap,
      recentApplications,
    });
  } catch (err) { next(err); }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-passwordHash").sort({ createdAt: -1 }).limit(100);
    res.json({ users });
  } catch (err) { next(err); }
};

const getAllJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find().populate("recruiter", "name email").sort({ createdAt: -1 }).limit(100);
    res.json({ jobs });
  } catch (err) { next(err); }
};

const toggleJobStatus = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    job.status = job.status === "open" ? "closed" : "open";
    await job.save();
    res.json({ job });
  } catch (err) { next(err); }
};

module.exports = { getStats, getUsers, getAllJobs, toggleJobStatus };
