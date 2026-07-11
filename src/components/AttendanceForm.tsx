import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";

import type {
  AttendanceRecord,
  AttendanceRecordInput,
  AttendanceStatus,
} from "../types/attendance";
import { ATTENDANCE_STATUSES } from "../types/attendance";
import type { Student } from "../types/student";

type DateField = { date: string };

interface AttendanceFormProps {
  students: Student[];
  isEditing: boolean;
  editingRecord: AttendanceRecord | null;
  isSubmitting: boolean;
  onSubmit: (input: AttendanceRecordInput) => void;
  onCancelEdit: () => void;
}

function AttendanceForm({
  students,
  isEditing,
  editingRecord,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: AttendanceFormProps) {
  const [studentId, setStudentId] = useState<number | "">("");
  const [status, setStatus] = useState<AttendanceStatus | "">("");
  const [studentError, setStudentError] = useState("");
  const [statusError, setStatusError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<DateField>();

  useEffect(() => {
    // Syncing an async query result into editable local state - there's no
    // render-time value to adjust against (the pattern React suggests
    // instead of an effect) since this data arrives after the render where
    // editingRecord changes, not during it.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (editingRecord) {
      setStudentId(editingRecord.student);
      setStatus(editingRecord.status);
      setValue("date", editingRecord.date);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [editingRecord, setValue]);

  const submitAttendance = (formValues: DateField) => {
    if (!studentId || !status) return;

    onSubmit({ student: studentId, date: formValues.date, status });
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

  const selectedStudent = students.find((student) => student.id === studentId);

  return (
    <div className="form-card">
      <h1>{isEditing ? "Update Attendance" : "Mark Attendance"}</h1>

      <form onSubmit={onFormSubmit}>
        <div className="form-group">
          <label htmlFor="student">Student</label>

          {isEditing ? (
            // Editing changes an existing record, not who it belongs to -
            // reassigning the student would effectively delete one
            // student's attendance and create another's.
            <p className="static-field">
              {selectedStudent
                ? `${selectedStudent.studentId} - ${selectedStudent.name}`
                : ""}
            </p>
          ) : (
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
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.studentId} - {student.name}
                </option>
              ))}
            </select>
          )}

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
              const nextStatus = event.target.value as AttendanceStatus | "";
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

        <button className="submit-btn" type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Submitting..."
            : isEditing
              ? "Update Attendance"
              : "Mark Attendance"}
        </button>

        {isEditing && (
          <button className="cancel-btn" type="button" onClick={onCancelEdit}>
            Cancel Edit
          </button>
        )}
      </form>
    </div>
  );
}

export default AttendanceForm;
