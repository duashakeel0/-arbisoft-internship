import "./Dashboard.css";
import { useAttendanceRecords } from "../hooks/useAttendanceRecords";
import { useAttendanceStats } from "../hooks/useAttendanceStats";

function Dashboard() {
  const { data: records, isLoading, isError } = useAttendanceRecords();

  const stats = useAttendanceStats(records ?? []);

  return (
    <div>
      <h1>Welcome to CampusHub 🎓</h1>
      <p>University Attendance Management System</p>

      {isLoading && <p>Loading dashboard stats...</p>}
      {isError && <p className="error">Failed to load attendance records.</p>}

      {records && (
        <div className="stats-grid">
          <div className="stat-card">
            <h2>{stats.total}</h2>
            <p>Total Records</p>
          </div>

          <div className="stat-card">
            <h2>{stats.present}</h2>
            <p>Present</p>
          </div>

          <div className="stat-card">
            <h2>{stats.absent}</h2>
            <p>Absent</p>
          </div>

          <div className="stat-card">
            <h2>{stats.late}</h2>
            <p>Late</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
