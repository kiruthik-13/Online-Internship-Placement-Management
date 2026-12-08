const { body, validationResult } = require("express-validator");
const Job = require("../models/Job");

const toArray = (val) => {
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  if (typeof val === "string") return val.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
};

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: "Validation failed", errors: errors.array() });
    return true;
  }
  return false;
};

const jobRules = [
  body("companyName").trim().notEmpty().withMessage("Company name is required"),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("type").isIn(["job", "internship"]).withMessage("Type must be job or internship"),
  body("deadline").isISO8601().withMessage("Valid deadline is required"),
];

const createJob = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;
    const b = req.body;
    const job = await Job.create({
      recruiter: req.user._id,
      companyName: b.companyName,
      title: b.title,
      description: b.description,
      type: b.type,
      location: b.location || "",
      mode: b.mode || "onsite",
      salaryOrStipend: b.salaryOrStipend || "",
      skillsRequired: toArray(b.skillsRequired),
      eligibility: {
        minCgpa: b.eligibility?.minCgpa || b.minCgpa || "",
        departments: toArray(b.eligibility?.departments ?? b.departments),
        graduationYear: b.eligibility?.graduationYear || b.graduationYear || "",
      },
      deadline: b.deadline,
      status: b.status || "open",
    });
    res.status(201).json({ job });
  } catch (err) { next(err); }
};

const getJobs = async (req, res, next) => {
  try {
    const { q, type, location, mode, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (mode) filter.mode = mode;
    if (status) filter.status = status;
    else filter.status = "open";
    if (location) filter.location = { $regex: location, $options: "i" };
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { companyName: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { skillsRequired: { $regex: q, $options: "i" } },
      ];
    }
    const jobs = await Job.find(filter).sort({ createdAt: -1 }).populate("recruiter", "name email");
    res.json({ jobs });
  } catch (err) { next(err); }
};

const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate("recruiter", "name email");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json({ job });
  } catch (err) { next(err); }
};

const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (err) { next(err); }
};

const updateJob = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to update this job" });
    }
    const b = req.body;
    Object.assign(job, {
      companyName: b.companyName, title: b.title, description: b.description, type: b.type,
      location: b.location || "", mode: b.mode || "onsite", salaryOrStipend: b.salaryOrStipend || "",
      skillsRequired: toArray(b.skillsRequired),
      eligibility: {
        minCgpa: b.eligibility?.minCgpa || b.minCgpa || "",
        departments: toArray(b.eligibility?.departments ?? b.departments),
        graduationYear: b.eligibility?.graduationYear || b.graduationYear || "",
      },
      deadline: b.deadline, status: b.status || job.status,
    });
    await job.save();
    res.json({ job });
  } catch (err) { next(err); }
};

const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to delete this job" });
    }
    await job.deleteOne();
    res.json({ message: "Job deleted" });
  } catch (err) { next(err); }
};

module.exports = { createJob, getJobs, getJobById, getMyJobs, updateJob, deleteJob, jobRules };
