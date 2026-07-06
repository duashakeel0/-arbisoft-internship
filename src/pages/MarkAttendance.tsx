import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import "./MarkAttendance.css";

import type {
  AttendanceRecordInput,
  AttendanceStatus,
} from "../types/attendance";
import { ATTENDANCE_STATUSES } from "../types/attendance";
import {
  createAttendanceRecord,
  deleteAttendanceRecord,
  fetchAttendanceRecord,
  fetchAttendanceRecords,
  updateAttendanceRecord,
} from "../api/attendance";
import { fetchStudents } from "../api/students";

type DateField = { date: string };

function MarkAttendance() {
  // Controlled inputs: student and status are managed with useState +
  // value/onChange, alongside the uncontrolled "date" field registered
  // through react-hook-form.
  const [studentId, setStudentId] = useState<number | "">("");
  const [status, setStatus] = useState<AttendanceStatus | "">("");
  const [studentError, setStudentError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [editingRecordId, setEditingRecordId] = useState<number | null>(null);

  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<DateField>();

  const studentsQuery = useQuery({
    queryKey: ["students"],
    queryFn: fetchStudents,
  });

  const recordsQuery = useQuery({
    queryKey: ["records"],
    queryFn: fetchAttendanceRecords,
  });

  // Fetches the single record fresh (the "detail" endpoint) instead of
  // just reusing whatever's already in the list query's cache.
  const editingRecordQuery = useQuery({
    queryKey: ["records", editingRecordId],
    queryFn: () => fetchAttendanceRecord(editingRecordId!),
    enabled: editingRecordId !== null,
  });

  useEffect(() => {
    // Syncing an async query result into editable local state - there's no
    // render-time value to adjust against (the pattern React suggests
    // instead of an effect) since this data arrives after the render where
    // editingRecordId changes, not during it.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (editingRecordQuery.data) {
      setStudentId(editingRecordQuery.data.student);
      setStatus(editingRecordQuery.data.status);
      setValue("date", editingRecordQuery.data.date);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [editingRecordQuery.data, setValue]);

  function resetForm() {
    reset();
    setStudentId("");
    setStatus("");
    setStudentError("");
    setStatusError("");
    setEditingRecordId(null);
  }

  const createMutation = useMutation({
    mutationFn: createAttendanceRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["records"] });
      toast.success("Attendance marked successfully!");
      resetForm();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to mark attendance.",
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: number;
      input: AttendanceRecordInput;
    }) => updateAttendanceRecord(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["records"] });
      toast.success("Attendance record updated!");
      resetForm();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update attendance record.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAttendanceRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["records"] });
      toast.success("Attendance record deleted.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete attendance record.",
      );
    },
  });

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const submitAttendance = (formValues: DateField) => {
    if (!studentId || !status) return;

    const input: AttendanceRecordInput = {
      student: studentId,
      date: formValues.date,
      status,
    };

    if (editingRecordId) {
      updateMutation.mutate({ id: editingRecordId, input });
    } else {
      createMutation.mutate(input);
    }
  };

  const onFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Runs regardless of react-hook-form's own validation gate, so
    // these errors show even when "date" is also empty - otherwise
    // handleSubmit would never invoke submitAttendance at all, and
    // student/status errors would never appear.
    setStudentError(studentId ? "" : "Please select a student");
    setStatusError(status ? "" : "Please select a status");

    void handleSubmit(submitAttendance)(event);
  };

  const studentsById = new Map(
    (studentsQuery.data ?? []).map((student) => [student.id, student]),
  );

  return (
    <div>
      <div className="form-card">
        <h1>{editingRecordId ? "Update Attendance" : "Mark Attendance"}</h1>

        {studentsQuery.isLoading && <p>Loading students...</p>}
        {studentsQuery.isError && (
          <p className="error">
            Failed to load students. Is the backend running?
          </p>
        )}

        {studentsQuery.data && (
          <form onSubmit={onFormSubmit}>
            <div className="form-group">
              <label htmlFor="student">Student</label>

              <select
                id="student"
                value={studentId}
                onChange={(event) => {
                  const value = event.target.value;
                  setStudentId(value ? Number(value) : "");
                  if (value) setStudentError("");
                }}
              >
                <option value="">Select Student</option>
                {studentsQuery.data.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.studentId} - {student.name}
                  </option>
                ))}
              </select>

              {studentError && <p className="error">{studentError}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>

              <input
                id="date"
                type="date"
                {...register("date", { required: "Date is required" })}
              />

              {errors.date && <p className="error">{errors.date.message}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>

              <select
                id="status"
                value={status}
                onChange={(event) => {
                  const nextStatus = event.target.value as
                    | AttendanceStatus
                    | "";
                  setStatus(nextStatus);
                  if (nextStatus) setStatusError("");
                }}
              >
                <option value="">Select Status</option>
                {ATTENDANCE_STATUSES.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>

              {statusError && <p className="error">{statusError}</p>}
            </div>

            <button
              className="submit-btn"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Submitting..."
                : editingRecordId
                  ? "Update Attendance"
                  : "Mark Attendance"}
            </button>

            {editingRecordId && (
              <button
                className="cancel-btn"
                type="button"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </form>
        )}
      </div>

      <div className="records-section">
        <h2>Attendance Records</h2>

        {recordsQuery.isLoading && <p>Loading records...</p>}
        {recordsQuery.isError && (
          <p className="error">Failed to load attendance records.</p>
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
