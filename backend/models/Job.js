const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    companyName: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    type: { type: String, enum: ["job", "internship"], required: true },
    location: { type: String, trim: true, default: "" },
    mode: { type: String, enum: ["onsite", "remote", "hybrid"], default: "onsite" },
    salaryOrStipend: { type: String, trim: true, default: "" },
    skillsRequired: { type: [String], default: [] },
    eligibility: {
      minCgpa: { type: String, default: "" },
      departments: { type: [String], default: [] },
      graduationYear: { type: String, default: "" },
    },
    deadline: { type: Date, required: true },
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", companyName: "text", description: "text", location: "text" });

module.exports = mongoose.model("Job", jobSchema);
