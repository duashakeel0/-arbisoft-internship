import { useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import "./MarkAttendance.css";

import type { AttendanceForm, AttendanceStatus } from "../types/attendance";
import { ATTENDANCE_STATUSES } from "../types/attendance";
import { markAttendanceApi } from "../api/attendance";
import { useAttendanceContext } from "../hooks/useAttendanceContext";

type RegisteredFields = Omit<AttendanceForm, "status">;

function MarkAttendance() {
  // Controlled input: managed with useState + value/onChange instead of
  // react-hook-form's register, alongside the uncontrolled fields below.
  const [status, setStatus] = useState<AttendanceStatus | "">("");
  const [statusError, setStatusError] = useState("");

  const { addRecord } = useAttendanceContext();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisteredFields>();

  const submitAttendance = async (formValues: RegisteredFields) => {
    if (!status) return;

    const data: AttendanceForm = { ...formValues, status };

    try {
      await markAttendanceApi(data);
      addRecord(data);
      toast.success("Attendance marked successfully!");
      reset();
      setStatus("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to mark attendance.",
      );
    }
  };

  const onFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    setStatusError(status ? "" : "Please select a status");
    void handleSubmit(submitAttendance)(event);
  };

  return (
    <div className="form-card">
      <h1>Mark Attendance</h1>

      <form onSubmit={onFormSubmit}>
        <div className="form-group">
          <label htmlFor="studentName">Student Name</label>

          <input
            id="studentName"
            {...register("studentName", {
              required: "Student Name is required",
            })}
          />

          {errors.studentName && (
            <p className="error">{errors.studentName.message}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="studentId">Student ID</label>

          <input
            id="studentId"
            {...register("studentId", {
              required: "Student ID is required",
              pattern: {
                value: /^[A-Za-z0-9]+$/,
                message: "Student ID must be alphanumeric",
              },
            })}
          />

          {errors.studentId && (
            <p className="error">{errors.studentId.message}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>

          <input
            id="date"
            type="date"
            {...register("date", {
              required: "Date is required",
            })}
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
          {isSubmitting ? "Submitting..." : "Mark Attendance"}
        </button>
      </form>
    </div>
  );
}

export default MarkAttendance;
