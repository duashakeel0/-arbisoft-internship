import { Routes, Route } from "react-router-dom";

import Dashboard from "../pages/Dashboard";
import Students from "../pages/Students";
import MarkAttendance from "../pages/MarkAttendance";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Approvals from "../pages/Approvals";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/students" element={<Students />} />
        <Route path="/attendance" element={<MarkAttendance />} />
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/admin/approvals" element={<Approvals />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
