const path = require("path");
const fs = require("fs/promises");
const crypto = require("crypto");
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

const LOCAL_RESUME_DIR = path.join(__dirname, "..", "uploads", "resumes");
const LOCAL_PUBLIC_ID_PREFIX = "local:";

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

const removeLocalResume = async (publicId) => {
  if (!publicId || !publicId.startsWith(LOCAL_PUBLIC_ID_PREFIX)) return;
  const filename = publicId.slice(LOCAL_PUBLIC_ID_PREFIX.length);
  try {
    await fs.unlink(path.join(LOCAL_RESUME_DIR, filename));
  } catch (_) {
    // Already gone — nothing to clean up.
  }
};

const saveLocalResume = async (req, file) => {
  await fs.mkdir(LOCAL_RESUME_DIR, { recursive: true });
  const ext = (path.extname(file.originalname) || ".pdf").toLowerCase();
  const filename = `user_${req.user._id}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}${ext}`;
  await fs.writeFile(path.join(LOCAL_RESUME_DIR, filename), file.buffer);

  const baseUrl = (process.env.SERVER_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
  return {
    url: `${baseUrl}/uploads/resumes/${filename}`,
    publicId: `${LOCAL_PUBLIC_ID_PREFIX}${filename}`,
  };
};

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Resume file is required" });

    const profile = await StudentProfile.findOne({ user: req.user._id });
    let uploaded;

    if (isConfigured()) {
      const folder = "placement-portal/resumes";

      // Delete the previous cloud resume so old files don't accumulate.
      if (profile?.resumePublicId && !profile.resumePublicId.startsWith(LOCAL_PUBLIC_ID_PREFIX)) {
        try { await cloudinary.uploader.destroy(profile.resumePublicId, { resource_type: "raw" }); } catch (_) {}
      }

      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder, resource_type: "raw", public_id: `user_${req.user._id}_${Date.now()}` },
          (error, uploadedFile) => (error ? reject(error) : resolve(uploadedFile))
        );
        stream.end(req.file.buffer);
      });

      uploaded = { url: result.secure_url, publicId: result.public_id };
    } else {
      // Local fallback keeps the feature usable in development and demos.
      if (profile?.resumePublicId) await removeLocalResume(profile.resumePublicId);
      uploaded = await saveLocalResume(req, req.file);
    }

    const updated = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: { resumeUrl: uploaded.url, resumePublicId: uploaded.publicId }, $setOnInsert: { user: req.user._id } },
      { new: true, upsert: true }
    ).populate("user", "name email role");

    res.json({
      message: "Resume uploaded",
      resumeUrl: updated.resumeUrl,
      storage: isConfigured() ? "cloudinary" : "local",
      profile: updated,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyProfile, upsertMyProfile, uploadResume };
