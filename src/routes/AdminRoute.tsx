import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/useAuth";

function AdminRoute() {
  const { isAuthenticated, isAdmin, isAdminLoading } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isAdminLoading) {
    return <p>Loading...</p>;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
