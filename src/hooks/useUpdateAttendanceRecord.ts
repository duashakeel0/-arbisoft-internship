import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { QUERY_KEYS } from "../constants/queryKeys";
import type { AttendanceRecordInput } from "../types/attendance";
import { updateAttendanceRecord } from "../api/attendance";

export function useUpdateAttendanceRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: AttendanceRecordInput }) =>
      updateAttendanceRecord(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.records });
      toast.success("Attendance record updated!");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update attendance record.",
      );
    },
  });
}
