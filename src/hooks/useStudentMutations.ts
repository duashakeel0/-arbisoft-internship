import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { QUERY_KEYS } from "../constants/queryKeys";
import { createStudent, deleteStudent } from "../api/students";

export function useStudentMutations(onCreateSettled?: () => void) {
  const queryClient = useQueryClient();

  const createStudentMutation = useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.students });
      toast.success("Student added!");
      onCreateSettled?.();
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
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.students });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.records });
      toast.success("Student removed.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove student.",
      );
    },
  });

  return { createStudentMutation, deleteStudentMutation };
}
