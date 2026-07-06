import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import "./Students.css";
import { fetchStudents } from "../api/students";
import { useAttendanceContext } from "../hooks/useAttendanceContext";

function Students() {
  const { records } = useAttendanceContext();

  const {
    data: students,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["students"],
    queryFn: fetchStudents,
  });

  // Computed once per records change instead of re-filtering the full
  // records list for every student row (O(n) lookups instead of O(n*m)).
  const attendanceCountByStudentId = useMemo(() => {
    const counts = new Map<string, number>();

    for (const record of records ?? []) {
      counts.set(record.studentId, (counts.get(record.studentId) ?? 0) + 1);
    }

    return counts;
  }, [records]);

  return (
    <div>
      <h1>Students</h1>
      <p>Manage student records here.</p>

      {isLoading && <p>Loading students...</p>}
      {isError && <p className="error">Failed to load students.</p>}

      {students && (
        <table className="students-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Department</th>
              <th>Attendance Marked</th>
            </tr>
          </thead>
          <tbody>
            {students?.map((student) => (
              <tr key={student.id}>
                <td>{student.id}</td>
                <td>{student.name}</td>
                <td>{student.department}</td>
                <td>{attendanceCountByStudentId.get(student.id) ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Students;
