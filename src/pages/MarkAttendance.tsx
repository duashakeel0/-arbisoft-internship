import { useState } from "react";
import "./MarkAttendance.css";

import type { AttendanceRecordInput } from "../types/attendance";
import AttendanceForm from "../components/AttendanceForm";
import { useStudents } from "../hooks/useStudents";
import {
  useAttendanceRecord,
  useAttendanceRecords,
} from "../hooks/useAttendanceRecords";
import { useCreateAttendanceRecord } from "../hooks/useCreateAttendanceRecord";
import { useUpdateAttendanceRecord } from "../hooks/useUpdateAttendanceRecord";
import { useDeleteAttendanceRecord } from "../hooks/useDeleteAttendanceRecord";

function MarkAttendance() {
  const [editingRecordId, setEditingRecordId] = useState<number | null>(null);
  const [formResetToken, setFormResetToken] = useState(0);

  const studentsQuery = useStudents();
  const recordsQuery = useAttendanceRecords();
  const editingRecordQuery = useAttendanceRecord(editingRecordId);

  const createMutation = useCreateAttendanceRecord();
  const updateMutation = useUpdateAttendanceRecord();
  const deleteMutation = useDeleteAttendanceRecord();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const onFormReset = () => {
    setEditingRecordId(null);
    setFormResetToken((token) => token + 1);
  };

  const handleSubmit = (input: AttendanceRecordInput) => {
    if (editingRecordId) {
      updateMutation.mutate(
        { id: editingRecordId, input },
        { onSuccess: onFormReset },
      );
    } else {
      createMutation.mutate(input, { onSuccess: onFormReset });
    }
  };

  const studentsById = new Map(
    (studentsQuery.data ?? []).map((student) => [student.id, student]),
  );

  return (
    <div>
      {studentsQuery.isLoading && <p>Loading students...</p>}
      {studentsQuery.isError && (
        <p className="error">Failed to load students. Is the backend running?</p>
      )}

      {studentsQuery.data && (
        <AttendanceForm
          key={editingRecordId ?? `new-${formResetToken}`}
          students={studentsQuery.data}
          isEditing={editingRecordId !== null}
          editingRecord={editingRecordQuery.data ?? null}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onCancelEdit={() => setEditingRecordId(null)}
        />
      )}

      <div className="records-section">
        <h2>Attendance Records</h2>

        {recordsQuery.isLoading && <p>Loading records...</p>}
        {recordsQuery.isError && (
          <p className="error">Failed to load attendance records.</p>
        )}
        {recordsQuery.isFetching && !recordsQuery.isLoading && (
          <p className="fetching-indicator">Refreshing records...</p>
        )}

        {recordsQuery.data && recordsQuery.data.length === 0 && (
          <p>No attendance records yet.</p>
        )}

        {recordsQuery.data && recordsQuery.data.length > 0 && (
          <table className="records-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recordsQuery.data.map((record) => {
                const student = studentsById.get(record.student);

                return (
                  <tr key={record.id}>
                    <td>
                      {student
                        ? `${student.studentId} - ${student.name}`
                        : record.student}
                    </td>
                    <td>{record.date}</td>
                    <td>{record.status}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setEditingRecordId(record.id)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(record.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default MarkAttendance;
