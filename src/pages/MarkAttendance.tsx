import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import "./MarkAttendance.css";

import type { AttendanceForm } from "../types/attendance";

function MarkAttendance() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AttendanceForm>();

  const onSubmit = async (data: AttendanceForm) => {
    try {
      console.log(data);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Attendance marked successfully!");
      reset();
    } catch {
      toast.error("Failed to mark attendance.");
    }
  };

  return (
    <div className="form-card">
      <h1>Mark Attendance</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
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

          {errors.date && (
            <p className="error">{errors.date.message}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Status</label>

          <select
            id="status"
            {...register("status", {
              required: "Please select a status",
            })}
          >
            <option value="">Select Status</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Late">Late</option>
          </select>

          {errors.status && (
            <p className="error">{errors.status.message}</p>
          )}
        </div>

        <button
          className="submit-btn"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Mark Attendance"}
        </button>
      </form>
    </div>
  );
}

export default MarkAttendance;