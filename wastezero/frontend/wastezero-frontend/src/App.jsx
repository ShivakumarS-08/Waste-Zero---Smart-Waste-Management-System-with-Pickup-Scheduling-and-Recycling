import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SocketProvider } from "./context/SocketContext";

import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import VerifyOtp from "./pages/VerifyOtp.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Profile from "./pages/Profile.jsx";
import Opportunities from "./pages/Opportunities.jsx";
import CreateOpportunity from "./pages/CreateOpportunity.jsx";
import OpportunityDetails from "./pages/OpportunityDetails.jsx";
import EditOpportunity from "./pages/EditOpportunity.jsx";

import VolunteerDashboard from "./pages/dashboard/VolunteerDashboard.jsx";
import NgoDashboard from "./pages/dashboard/NgoDashboard.jsx";
import AdminDashboard from "./pages/dashboard/AdminDashboard.jsx";

import UsersPage from "./pages/admin/UsersPage";
import Reports from "./pages/admin/Reports";
import Moderation from "./pages/admin/Moderation";
import PlatformControl from "./pages/admin/PlatformControl";
import AdminOpportunities from "./pages/admin/AdminOpportunities";

import Applications from "./pages/ngo/Applications";
import Messages from "./pages/Messages";
import SchedulePickup from "./pages/schedule/SchedulePickup.jsx";
import WasteStatistics from "./pages/WasteStatistics.jsx";
import Settings from "./pages/Settings.jsx";
import Support from "./pages/Support.jsx";

function App() {
  return (
    <SocketProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth */}
          <Route path="/"                element={<Navigate to="/register" />} />
          <Route path="/register"        element={<Register />} />
          <Route path="/login"           element={<Login />} />
          <Route path="/verify"          element={<VerifyOtp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Role-based dashboard redirect */}
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Role-specific dashboards */}
          <Route path="/volunteer-dashboard" element={<VolunteerDashboard />} />
          <Route path="/ngo-dashboard"       element={<NgoDashboard />} />
          <Route path="/admin-dashboard"     element={<AdminDashboard />} />

          {/* Profile & Opportunities */}
          <Route path="/profile"                element={<Profile />} />
          <Route path="/opportunities"          element={<Opportunities />} />
          <Route path="/create-opportunity"     element={<CreateOpportunity />} />
          <Route path="/opportunity/:id"        element={<OpportunityDetails />} />
          <Route path="/edit-opportunity/:id"   element={<EditOpportunity />} />

          {/* Admin */}
          <Route path="/users"           element={<UsersPage />} />
          <Route path="/reports"         element={<Reports />} />
          <Route path="/moderation"      element={<Moderation />} />
          <Route path="/platform-health" element={<PlatformControl />} />
          <Route path="/platform-opportunities" element={<AdminOpportunities />} />

          {/* NGO */}
          <Route path="/applications" element={<Applications />} />
          <Route path="/messages"     element={<Messages />} />

          {/* Volunteer */}
          <Route path="/schedule" element={<SchedulePickup />} />
          <Route path="/impact"   element={<WasteStatistics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/support"  element={<Support />} />
        </Routes>
      </BrowserRouter>
    </SocketProvider>
  );
}

export default App;