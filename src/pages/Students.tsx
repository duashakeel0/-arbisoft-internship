import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import "./Students.css";
import { createStudent, deleteStudent, fetchStudents } from "../api/students";
import { fetchAttendanceRecords } from "../api/attendance";
import type { Student, StudentInput } from "../types/student";

function Students() {
  const queryClient = useQueryClient();

  const {
    data: students,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["students"],
    queryFn: fetchStudents,
  });

  const { data: records } = useQuery({
    queryKey: ["records"],
    queryFn: fetchAttendanceRecords,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentInput>();

  const createStudentMutation = useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student added!");
      reset();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to add student.",
      );
    },
  });

  const deleteStudentMutation = useMutation({
    mutationFn: deleteStudent,
    onSuccess: () => {
      // Deleting a student cascades and deletes their attendance records
      // too, so both lists need to refresh.
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["records"] });
      toast.success("Student removed.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove student.",
      );
    },
  });

  const onAddStudent = (input: StudentInput) => {
    createStudentMutation.mutate(input);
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

    for (const record of records ?? []) {
      counts.set(record.student, (counts.get(record.student) ?? 0) + 1);
    }

    return counts;
  }, [records]);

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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students?.map((student) => (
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
