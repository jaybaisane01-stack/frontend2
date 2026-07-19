import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./features/auth/Login";
import Register from "./features/auth/Register";

// Placeholder imports for pages (We will build these in Phase 3, Part 2)
const Home = () => <div>Landing Page</div>;
const Login = () => <div>Login Page</div>;
const Register = () => <div>Register Page</div>;
const PatientDashboard = () => <div>Patient Dashboard</div>;
const DoctorDashboard = () => <div>Doctor Dashboard</div>;
const AdminDashboard = () => <div>Admin Dashboard</div>;
const NotFound = () => <div>404 - Page Not Found</div>;

export default function App() {
  return (
    <Router>
      <Route element={<ProtectedRoute allowedRoles={["PATIENT"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<PatientDashboard />} />
          {/* Other patient routes */}
        </Route>
      </Route>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Patient Routes */}
        <Route element={<ProtectedRoute allowedRoles={["PATIENT"]} />}>
          <Route path="/dashboard" element={<PatientDashboard />} />
          {/* Appointment booking routes will go here */}
        </Route>

        {/* Doctor Routes */}
        <Route element={<ProtectedRoute allowedRoles={["DOCTOR"]} />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>

        {/* Catch All */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}