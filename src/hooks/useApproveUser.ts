import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { QUERY_KEYS } from "../constants/queryKeys";
import { approveUser } from "../api/auth";

export function useApproveUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: approveUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.pendingUsers });
      toast.success("User approved.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to approve user.",
      );
    },
  });
}
