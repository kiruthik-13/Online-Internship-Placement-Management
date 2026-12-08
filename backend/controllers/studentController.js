const StudentProfile = require("../models/StudentProfile");
const { cloudinary, isConfigured } = require("../config/cloudinary");

const toArray = (val) => {
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  if (typeof val === "string") return val.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
};

const parseMaybeJson = (val, fallback) => {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val !== "string") return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

const getMyProfile = async (req, res, next) => {
  try {
    let profile = await StudentProfile.findOne({ user: req.user._id }).populate("user", "name email role");
    if (!profile) {
      profile = await StudentProfile.create({ user: req.user._id });
      profile = await StudentProfile.findById(profile._id).populate("user", "name email role");
    }
    res.json({ profile });
  } catch (err) {
    next(err);
  }
};

const upsertMyProfile = async (req, res, next) => {
  try {
    const body = req.body || {};
    const update = {
      phone: body.phone ?? "",
      location: body.location ?? "",
      department: body.department ?? "",
      cgpa: body.cgpa ?? "",
      graduationYear: body.graduationYear ?? "",
      skills: toArray(body.skills),
      education: parseMaybeJson(body.education, []),
      projects: parseMaybeJson(body.projects, []),
      certifications: toArray(body.certifications),
      linkedIn: body.linkedIn ?? "",
      github: body.github ?? "",
    };

    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: update, $setOnInsert: { user: req.user._id } },
      { new: true, upsert: true, runValidators: true }
    ).populate("user", "name email role");

    res.json({ profile });
  } catch (err) {
    next(err);
  }
};

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Resume file is required" });
    if (!isConfigured()) {
      return res.status(500).json({ message: "Cloudinary is not configured. Set CLOUDINARY_* in backend/.env" });
    }

    const profile = await StudentProfile.findOne({ user: req.user._id });
    const folder = "placement-portal/resumes";

    // delete old resume if present
    if (profile && profile.resumePublicId) {
      try { await cloudinary.uploader.destroy(profile.resumePublicId, { resource_type: "raw" }); } catch (_) {}
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: "raw", public_id: `user_${req.user._id}_${Date.now()}` },
        (error, uploaded) => (error ? reject(error) : resolve(uploaded))
      );
      stream.end(req.file.buffer);
    });

    const updated = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: { resumeUrl: result.secure_url, resumePublicId: result.public_id }, $setOnInsert: { user: req.user._id } },
      { new: true, upsert: true }
    ).populate("user", "name email role");

    res.json({ message: "Resume uploaded", resumeUrl: updated.resumeUrl, profile: updated });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyProfile, upsertMyProfile, uploadResume };
