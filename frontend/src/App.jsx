import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import StudentProfile from "./pages/StudentProfile";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import MyApplications from "./pages/MyApplications";
import RecruiterJobs from "./pages/RecruiterJobs";
import JobApplications from "./pages/JobApplications";
import AdminDashboard from "./pages/AdminDashboard";
import Notifications from "./pages/Notifications";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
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
    </Routes>
  );
}

export default App;
