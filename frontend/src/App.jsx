import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

// Route-level code splitting: each page is loaded only when it is visited.
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const StudentProfile = lazy(() => import("./pages/StudentProfile"));
const Jobs = lazy(() => import("./pages/Jobs"));
const JobDetail = lazy(() => import("./pages/JobDetail"));
const MyApplications = lazy(() => import("./pages/MyApplications"));
const RecruiterJobs = lazy(() => import("./pages/RecruiterJobs"));
const JobApplications = lazy(() => import("./pages/JobApplications"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const Notifications = lazy(() => import("./pages/Notifications"));

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/student" element={<ProtectedRoute roles={["student"]}><Dashboard title="Student Dashboard" /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute roles={["student"]}><StudentProfile /></ProtectedRoute>} />
        <Route path="/student/applications" element={<ProtectedRoute roles={["student"]}><MyApplications /></ProtectedRoute>} />
        <Route path="/jobs" element={<ProtectedRoute roles={["student","recruiter","admin"]}><Jobs /></ProtectedRoute>} />
        <Route path="/jobs/:id" element={<ProtectedRoute roles={["student","recruiter","admin"]}><JobDetail /></ProtectedRoute>} />
        <Route path="/recruiter" element={<ProtectedRoute roles={["recruiter"]}><Dashboard title="Recruiter Dashboard" /></ProtectedRoute>} />
        <Route path="/recruiter/jobs" element={<ProtectedRoute roles={["recruiter"]}><RecruiterJobs /></ProtectedRoute>} />
        <Route path="/recruiter/jobs/:jobId/applications" element={<ProtectedRoute roles={["recruiter","admin"]}><JobApplications /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
