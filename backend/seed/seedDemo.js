require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const Job = require("../models/Job");
const Application = require("../models/Application");
const Notification = require("../models/Notification");

const DAY = 24 * 60 * 60 * 1000;
const inDays = (days) => new Date(Date.now() + days * DAY);
const password = process.env.DEMO_SEED_PASSWORD || "Demo@1234";

const upsertUser = async ({ name, email, role }) => {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email },
    { $set: { name, email, role, passwordHash, isVerified: true } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
};

(async () => {
  try {
    await connectDB();

    const [student, recruiter, admin] = await Promise.all([
      upsertUser({ name: "Aarav Sharma", email: "student@demo.com", role: "student" }),
      upsertUser({ name: "Priya Nair", email: "recruiter@demo.com", role: "recruiter" }),
      upsertUser({ name: "Placement Admin", email: "admin@demo.com", role: "admin" }),
    ]);

    const oldJobs = await Job.find({ recruiter: recruiter._id }).select("_id");
    const oldJobIds = oldJobs.map((j) => j._id);
    if (oldJobIds.length) {
      await Application.deleteMany({ job: { $in: oldJobIds } });
    }
    await Job.deleteMany({ recruiter: recruiter._id });
    await Notification.deleteMany({ user: { $in: [student._id, recruiter._id, admin._id] } });

    await StudentProfile.findOneAndUpdate(
      { user: student._id },
      {
        $set: {
          phone: "+91 98765 43210",
          location: "Bengaluru, India",
          department: "Computer Science & Engineering",
          cgpa: "8.7",
          graduationYear: "2027",
          skills: ["React", "JavaScript", "Node.js", "MongoDB", "Git"],
          certifications: ["AWS Cloud Practitioner", "Meta Front-End Developer"],
          linkedIn: "https://linkedin.com/in/aarav-sharma",
          github: "https://github.com/aarav-sharma",
        },
        $setOnInsert: { user: student._id },
      },
      { new: true, upsert: true }
    );

    const jobs = await Job.create([
      {
        recruiter: recruiter._id,
        companyName: "Nimbus Labs",
        title: "Frontend Developer Intern",
        description:
          "Work with our product team to build responsive interfaces in React. You will collaborate with designers, write reusable components, and help improve accessibility across the platform.\n\nWhat you will do:\n- Build and maintain React components\n- Translate Figma designs into working UI\n- Debug and improve performance\n- Participate in code reviews",
        type: "internship",
        location: "Remote",
        mode: "remote",
        salaryOrStipend: "₹25,000 / month",
        skillsRequired: ["React", "JavaScript", "CSS", "Git"],
        eligibility: { minCgpa: "7.0", departments: ["CSE", "IT"], graduationYear: "2027" },
        deadline: inDays(30),
        status: "open",
      },
      {
        recruiter: recruiter._id,
        companyName: "Cloudspire Technologies",
        title: "Backend Engineer Intern",
        description:
          "Join the platform team to build APIs and services that power our learning products. You will work with Node.js, Express, and MongoDB, and learn how production systems are deployed and monitored.\n\nWhat you will do:\n- Develop REST APIs with Express\n- Model data in MongoDB\n- Write tests for critical flows\n- Work with senior engineers on code reviews",
        type: "internship",
        location: "Bengaluru, India",
        mode: "hybrid",
        salaryOrStipend: "₹30,000 / month",
        skillsRequired: ["Node.js", "Express", "MongoDB", "REST APIs"],
        eligibility: { minCgpa: "7.5", departments: ["CSE", "IT", "ECE"], graduationYear: "2027" },
        deadline: inDays(24),
        status: "open",
      },
      {
        recruiter: recruiter._id,
        companyName: "Vertex Systems",
        title: "Associate Software Engineer",
        description:
          "A full-time graduate role for students who enjoy solving real customer problems. You will rotate through backend and frontend teams during your first six months before settling into a specialist track.\n\nRequirements:\n- Strong fundamentals in data structures and algorithms\n- Familiarity with Java or Python\n- Good communication and teamwork skills",
        type: "job",
        location: "Hyderabad, India",
        mode: "onsite",
        salaryOrStipend: "₹8–12 LPA",
        skillsRequired: ["Java", "Python", "SQL", "Problem Solving"],
        eligibility: { minCgpa: "7.0", departments: ["CSE", "IT"], graduationYear: "2026" },
        deadline: inDays(45),
        status: "open",
      },
      {
        recruiter: recruiter._id,
        companyName: "Insightly Analytics",
        title: "Data Analyst Intern",
        description:
          "Help our analytics team turn raw data into clear, actionable insights. You will write SQL queries, build dashboards, and present findings to product managers.\n\nWhat you will do:\n- Clean and explore datasets\n- Build dashboards in Power BI\n- Write SQL reports\n- Summarize insights for stakeholders",
        type: "internship",
        location: "Remote",
        mode: "remote",
        salaryOrStipend: "₹20,000 / month",
        skillsRequired: ["Python", "SQL", "Excel", "Power BI"],
        eligibility: { minCgpa: "6.5", departments: ["CSE", "IT", "ECE", "MATH"], graduationYear: "2027" },
        deadline: inDays(18),
        status: "open",
      },
    ]);

    const applications = await Application.create([
      {
        student: student._id,
        job: jobs[0]._id,
        coverNote: "I have built several React dashboards and would love to contribute to Nimbus Labs.",
        status: "Shortlisted",
        statusHistory: [
          { status: "Applied", note: "Application submitted" },
          { status: "Under Review", note: "Profile reviewed by recruiter" },
          { status: "Shortlisted", note: "Shortlisted for an interview" },
        ],
      },
      {
        student: student._id,
        job: jobs[1]._id,
        coverNote: "I enjoy backend development and have built REST APIs with Express and MongoDB.",
        status: "Under Review",
        statusHistory: [
          { status: "Applied", note: "Application submitted" },
          { status: "Under Review", note: "Recruiter is reviewing applications" },
        ],
      },
      {
        student: student._id,
        job: jobs[2]._id,
        coverNote: "I am interested in the full-time associate engineer role.",
        status: "Applied",
        statusHistory: [{ status: "Applied", note: "Application submitted" }],
      },
    ]);

    await Notification.create([
      {
        user: student._id,
        title: "You have been shortlisted",
        message: "Nimbus Labs shortlisted you for the Frontend Developer Intern role.",
        type: "status",
        link: "/student/applications",
      },
      {
        user: student._id,
        title: "Application under review",
        message: "Cloudspire Technologies is reviewing your Backend Engineer Intern application.",
        type: "status",
        link: "/student/applications",
      },
      {
        user: student._id,
        title: "Welcome to PlaceHub",
        message: "Complete your profile and upload a resume to stand out to recruiters.",
        type: "info",
        link: "/student/profile",
      },
      {
        user: recruiter._id,
        title: "New application received",
        message: `Aarav Sharma applied for ${jobs[0].title}.`,
        type: "application",
        link: `/recruiter/jobs/${jobs[0]._id}/applications`,
      },
      {
        user: recruiter._id,
        title: "New application received",
        message: `Aarav Sharma applied for ${jobs[1].title}.`,
        type: "application",
        link: `/recruiter/jobs/${jobs[1]._id}/applications`,
      },
      {
        user: admin._id,
        title: "Weekly placement summary",
        message: `${jobs.length} jobs are open and ${applications.length} applications have been submitted.`,
        type: "info",
        link: "/admin",
      },
    ]);

    console.log("Demo data seeded.");
    console.log("Student:   student@demo.com");
    console.log("Recruiter: recruiter@demo.com");
    console.log("Admin:     admin@demo.com");
    console.log(`Password:  ${password}`);
    console.log(`Jobs: ${jobs.length}, applications: ${applications.length}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Demo seed failed:", err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
})();
