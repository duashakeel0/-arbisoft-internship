import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { QUERY_KEYS } from "../constants/queryKeys";
import { createStudent } from "../api/students";

export function useCreateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.students });
      toast.success("Student added!");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to add student.",
      );
    },
  });
}
