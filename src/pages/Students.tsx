import { useMemo } from "react";
import { useForm } from "react-hook-form";

import "./Students.css";
import type { Student, StudentInput } from "../types/student";
import { useStudents } from "../hooks/useStudents";
import { useAttendanceRecords } from "../hooks/useAttendanceRecords";
import { useCreateStudent } from "../hooks/useCreateStudent";
import { useDeleteStudent } from "../hooks/useDeleteStudent";

function Students() {
  const studentsQuery = useStudents();
  const recordsQuery = useAttendanceRecords();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentInput>();

  const createStudentMutation = useCreateStudent();
  const deleteStudentMutation = useDeleteStudent();

  const onAddStudent = (input: StudentInput) => {
    createStudentMutation.mutate(input, { onSuccess: () => reset() });
  };

  const onDeleteStudent = (student: Student) => {
    const confirmed = window.confirm(
      `Remove ${student.name} (${student.studentId})? This will also delete their attendance history.`,
    );

    if (confirmed) {
      deleteStudentMutation.mutate(student.id);
    }
  };

  // Computed once per records change instead of re-filtering the full
  // records list for every student row (O(n) lookups instead of O(n*m)).
  // Keyed by the numeric Student PK, matching AttendanceRecord.student.
  const attendanceCountByStudentId = useMemo(() => {
    const counts = new Map<number, number>();

    for (const record of recordsQuery.data ?? []) {
      counts.set(record.student, (counts.get(record.student) ?? 0) + 1);
    }

    return counts;
  }, [recordsQuery.data]);

  return (
    <div>
      <h1>Students</h1>
      <p>Manage student records here.</p>

      <form
        className="add-student-form"
        onSubmit={handleSubmit(onAddStudent)}
      >
        <div className="form-group">
          <label htmlFor="studentId">Roll Number</label>

          <input
            id="studentId"
            {...register("studentId", {
              required: "Roll number is required",
              pattern: {
                value: /^[A-Za-z0-9]+$/,
                message: "Roll number must be alphanumeric",
              },
            })}
          />

          {errors.studentId && (
            <p className="error">{errors.studentId.message}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="name">Name</label>

          <input
            id="name"
            {...register("name", { required: "Name is required" })}
          />

          {errors.name && <p className="error">{errors.name.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="department">Department</label>

          <input
            id="department"
            {...register("department", {
              required: "Department is required",
            })}
          />

          {errors.department && (
            <p className="error">{errors.department.message}</p>
          )}
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "Add Student"}
        </button>
      </form>

      {studentsQuery.isLoading && <p>Loading students...</p>}
      {studentsQuery.isError && (
        <p className="error">Failed to load students.</p>
      )}
      {studentsQuery.isFetching && !studentsQuery.isLoading && (
        <p className="fetching-indicator">Refreshing students...</p>
      )}

      {studentsQuery.data && studentsQuery.data.length === 0 && (
        <p>No students yet.</p>
      )}

      {studentsQuery.data && studentsQuery.data.length > 0 && (
        <table className="students-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Department</th>
              <th>Attendance Marked</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {studentsQuery.data.map((student) => (
              <tr key={student.id}>
                <td>{student.studentId}</td>
                <td>{student.name}</td>
                <td>{student.department}</td>
                <td>{attendanceCountByStudentId.get(student.id) ?? 0}</td>
                <td>
                  <button
                    type="button"
                    disabled={deleteStudentMutation.isPending}
                    onClick={() => onDeleteStudent(student)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Students;
